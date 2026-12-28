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
 * - Uses `rg`, or `grep` if that is unavailable, to find the files to edit.
 * - Exits non-zero if file discovery or an update fails.
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const logger = require("./lib/logger");
const paths = require("./lib/paths");

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    diffPath: null,
    dir: paths.getProjectRoot(),
    dry: false,
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!opts.diffPath) { opts.diffPath = a; continue; }
    if (a === "--path") { opts.dir = args[++i]; continue; }

    if (a === "--dry") { opts.dry = true; continue; }
  }
  if (!opts.diffPath) {
    console.error("Usage: node build/apply-permissions-updates.js <diff.json> [--path <dir>] [--ext <csv>] [--dry]");
    process.exit(1);
  }
  if (!path.isAbsolute(opts.dir)) { opts.dir = path.join(paths.getProjectRoot(), opts.dir); }
  return opts;
}

function readDiff(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const diff = JSON.parse(raw);
  const updates = Array.isArray(diff.updated) ? diff.updated : [];
  return updates.filter((u) => u && u.old_name && u.new_name && u.old_name !== u.new_name);
}

function grepFilesContaining(dir, term) {
  let res = spawnSync("rg", ["-l", term, dir], { encoding: "utf-8" });
  if (res.error && res.error.code === "ENOENT") {
    res = spawnSync("grep", ["-R", "-l", term, dir], { encoding: "utf-8" });
  }
  if (res.error || (res.status !== 0 && res.status !== 1)) {
    logger.warn(`Failed to discover files for ${term}: ${res.error ? res.error.message : res.stderr || res.status}`);
    process.exitCode = 1;
  }
  return (res.stdout || "").split("\n").filter(Boolean);
}

/**
 * Apply every rename to one file in a single pass, so a chain such as
 * A -> B, B -> C does not rename A twice. Only whole identifiers match.
 * @returns {boolean} True if the file changed (or would, on a dry run)
 */
function applyToFile(file, renames, dry) {
  const names = [...renames.keys()].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(?<![\\p{ID_Continue}$\u200C\u200D])(?:${names.join("|")})(?![\\p{ID_Continue}$\u200C\u200D])`, "gu");
  const before = fs.readFileSync(file, "utf-8");
  const after = before.replace(pattern, (name) => renames.get(name));
  if (after === before) return false;
  if (!dry) fs.writeFileSync(file, after);
  logger.info(`${dry ? "Would update" : "Updated"} ${paths.relativePath(file)}`);
  return true;
}

function main() {
  const opts = parseArgs();
  const updates = readDiff(opts.diffPath);
  if (!updates.length) { logger.warn("No updates found in diff."); process.exit(0); }

  logger.header(`✏️ Applying ${updates.length} permission renames`);
  const renames = new Map(updates.map((u) => [u.old_name, u.new_name]));
  const files = new Set(updates.flatMap((u) => grepFilesContaining(opts.dir, u.old_name)));
  let changedFiles = 0;
  let failedFiles = 0;
  for (const f of files) {
    try {
      if (applyToFile(f, renames, opts.dry)) changedFiles++;
    } catch (err) {
      logger.warn(`Failed to update ${paths.relativePath(f)}: ${err.message}`);
      failedFiles++;
    }
  }

  logger.blank();
  if (opts.dry) logger.success(`Dry-run complete. ${changedFiles} files would be updated.`);
  else logger.success(`Updates applied. ${changedFiles} files modified.`);
  if (failedFiles) {
    logger.warn(`${failedFiles} files could not be updated.`);
    process.exitCode = 1;
  }
}

main();
