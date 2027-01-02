#!/usr/bin/env node
/**
 * apply-permissions-updates.js (simplified)
 *
 * Applies renames from a permissions diff JSON, matching whole identifiers only.
 * Only processes `updated`: [{ id, old_name, new_name }].
 *
 * Usage:
 *   node build/apply-permissions-updates.js <diff.json> [--path <dir>] [--dry]
 *
 * Notes:
 * - Searches every file under the directory, hidden ones included, for the old
 *   names as literal text. `.git`, `node_modules`, symlinks and binary files
 *   found inside it are skipped. A file counts as binary if it holds a NUL byte.
 * - Any other argument is an error, and nothing is changed.
 * - The `--path` you name is always followed, even if it is a symlink or one of
 *   those folders. If it names a binary file that contains an old name, as
 *   literal bytes (even inside a longer name) or as UTF-16LE, the file is left
 *   unchanged and reported as a failure.
 * - A non-UTF-8 file without NUL bytes that contains an old name is reported
 *   and left untouched.
 * - TypeScript identifiers written with Unicode escapes are out of scope.
 * - Exits non-zero if the diff is contradictory, or a file or folder cannot be
 *   read or updated.
 */

const fs = require("fs");
const path = require("path");
const { isUtf8 } = require("buffer");
const { randomBytes } = require("crypto");
const logger = require("./lib/logger");
const paths = require("./lib/paths");

const SKIPPED_DIRS = new Set([".git", "node_modules"]);

const USAGE = "Usage: node build/apply-permissions-updates.js <diff.json> [--path <dir>] [--dry]";

/** Refuse anything unrecognised: a mistyped --dry must never rewrite files. */
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    diffPath: null,
    dir: paths.getProjectRoot(),
    dry: false,
  };
  const reject = (reason) => {
    console.error(`${reason}\n${USAGE}`);
    process.exit(1);
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--dry") {
      opts.dry = true;
    } else if (a === "--path") {
      const value = args[++i];
      if (!value || value.startsWith("-")) reject("--path needs a value");
      opts.dir = value;
    } else if (a.startsWith("-") || opts.diffPath) {
      reject(`Unknown argument: ${a}`);
    } else {
      opts.diffPath = a;
    }
  }
  if (!opts.diffPath) reject("No diff file given");
  if (!path.isAbsolute(opts.dir)) { opts.dir = path.join(paths.getProjectRoot(), opts.dir); }
  return opts;
}

function readDiff(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const diff = JSON.parse(raw);
  const updates = Array.isArray(diff.updated) ? diff.updated : [];
  return updates.filter((u) => u && u.old_name && u.new_name && u.old_name !== u.new_name);
}

/** Map each old name to its new one, refusing two targets for one name. */
function buildRenames(updates) {
  const renames = new Map();
  for (const { old_name, new_name } of updates) {
    const existing = renames.get(old_name);
    if (existing !== undefined && existing !== new_name) {
      throw new Error(`Conflicting renames for ${old_name}: ${existing} and ${new_name}`);
    }
    renames.set(old_name, new_name);
  }
  return renames;
}

/**
 * List regular files under `target`, skipping symlinks found inside it.
 * @param {(entry: string, err: Error) => void} onError - Called for a folder that cannot be read
 */
function listFiles(target, onError) {
  try {
    if (!fs.statSync(target).isDirectory()) return [target];
    return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) return SKIPPED_DIRS.has(entry.name) ? [] : listFiles(full, onError);
      return entry.isFile() ? [full] : [];
    });
  } catch (err) {
    onError(target, err);
    return [];
  }
}

/** Replace a file's content, leaving the original intact if the write fails. */
function writeAtomically(file, content) {
  file = fs.realpathSync(file);
  // A short name of its own: appending to a long file name can pass the limit.
  const temp = path.join(path.dirname(file), `.rename-${randomBytes(8).toString("hex")}.tmp`);
  const { mode } = fs.statSync(file);
  let created = false;
  try {
    const fd = fs.openSync(temp, "wx", 0o600);
    created = true;
    try {
      fs.writeFileSync(fd, content);
    } finally {
      fs.closeSync(fd);
    }
    fs.chmodSync(temp, mode);
    fs.renameSync(temp, file);
  } catch (err) {
    if (created) fs.rmSync(temp, { force: true });
    throw err;
  }
}

/**
 * Apply every rename to one file in a single pass, so a chain such as
 * A -> B, B -> C does not rename A twice. Only whole identifiers match.
 * @param {boolean} named - True if the operator passed this file as `--path`
 * @returns {boolean} True if the file changed (or would, on a dry run)
 */
function applyToFile(file, renames, dry, named) {
  const bytes = fs.readFileSync(file);
  const oldNames = [...renames.keys()];
  if (bytes.includes(0)) {
    // A binary file is never rewritten. One the operator named must not pass as
    // success while it still holds an old name in any form we can recognise.
    const holds = (name) => bytes.includes(name) || bytes.includes(Buffer.from(name, "utf16le"));
    if (named && oldNames.some(holds)) {
      throw new Error("binary file holds an old name; left unchanged");
    }
    return false;
  }
  if (!oldNames.some((name) => bytes.includes(name))) return false;
  if (!isUtf8(bytes)) throw new Error("not valid UTF-8");

  const names = oldNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(?<![\\p{ID_Continue}$\u200C\u200D])(?:${names.join("|")})(?![\\p{ID_Continue}$\u200C\u200D])`, "gu");
  const before = bytes.toString("utf-8");
  const after = before.replace(pattern, (name) => renames.get(name));
  if (after === before) return false;
  if (!dry) writeAtomically(file, after);
  logger.info(`${dry ? "Would update" : "Updated"} ${paths.relativePath(file)}`);
  return true;
}

function main() {
  const opts = parseArgs();
  const updates = readDiff(opts.diffPath);
  if (!updates.length) { logger.warn("No updates found in diff."); process.exit(0); }

  const renames = buildRenames(updates);
  logger.header(`✏️ Applying ${renames.size} permission renames`);

  let changedFiles = 0;
  let failures = 0;
  const fail = (entry, err) => {
    logger.warn(`Failed on ${paths.relativePath(entry)}: ${err.message}`);
    failures++;
  };
  for (const file of listFiles(opts.dir, fail)) {
    try {
      if (applyToFile(file, renames, opts.dry, file === opts.dir)) changedFiles++;
    } catch (err) {
      fail(file, err);
    }
  }

  logger.blank();
  if (failures) {
    logger.warn(
      `Finished with ${failures} errors. ${changedFiles} files ${opts.dry ? "would be updated" : "modified"}.`,
    );
    process.exitCode = 1;
  } else if (opts.dry) {
    logger.success(`Dry-run complete. ${changedFiles} files would be updated.`);
  } else {
    logger.success(`Updates applied. ${changedFiles} files modified.`);
  }
}

try {
  main();
} catch (err) {
  logger.warn(err.message);
  process.exitCode = 1;
}
