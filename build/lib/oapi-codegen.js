/**
 * oapi-codegen.js - Find the pinned oapi-codegen for the Go generator
 *
 * Generated models in models/ are committed output of one oapi-codegen
 * version, config.oapiCodegen.version, the same one CI installs. Another
 * version emits different code: v2.9.0, for one, calls oapi-codegen/runtime
 * functions the runtime version in go.mod does not have, so every regenerated
 * model stops compiling. Generation therefore refuses any other version rather
 * than producing a broad, broken diff.
 *
 * Selection order is the caller's PATH first, then the directory `go install`
 * writes to (GOBIN, else the first GOPATH entry's bin, else ~/go/bin) as a
 * fallback. The fallback must never come first: a person who puts a pinned
 * copy on PATH would otherwise still get whatever older or newer copy sits in
 * ~/go/bin.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const config = require("./config");

const BINARY = process.platform === "win32" ? "oapi-codegen.exe" : "oapi-codegen";

/**
 * The command that installs the pinned version.
 * @returns {string}
 */
function installCommand() {
  const { module: toolModule, version } = config.oapiCodegen;
  return `go install ${toolModule}@${version}`;
}

/**
 * The directory `go install` puts binaries in, from the environment only.
 * @param {NodeJS.ProcessEnv} env
 * @returns {string}
 */
function goInstallDir(env) {
  if (env.GOBIN) {
    return env.GOBIN;
  }
  const firstGoPath = (env.GOPATH || "").split(path.delimiter).find(Boolean);
  const goPath = firstGoPath || path.join(env.HOME || env.USERPROFILE || os.homedir(), "go");
  return path.join(goPath, "bin");
}

/**
 * Directories to search, in order: PATH, then the go install directory.
 * @param {NodeJS.ProcessEnv} env
 * @returns {string[]}
 */
function searchDirs(env) {
  // An empty PATH entry means the current directory to a shell. It is skipped
  // on purpose: generation should never run an oapi-codegen that happens to sit
  // in the folder it was started from.
  const dirs = (env.PATH || "").split(path.delimiter).filter(Boolean);
  const fallback = goInstallDir(env);
  if (!dirs.includes(fallback)) {
    dirs.push(fallback);
  }
  return dirs;
}

function isExecutableFile(filePath) {
  try {
    if (!fs.statSync(filePath).isFile()) {
      return false;
    }
    fs.accessSync(filePath, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read the module version `oapi-codegen --version` prints on its last line,
 * such as "v2.5.1", or "(devel)" for a binary built from a source checkout.
 * @param {string} output
 * @returns {string|null}
 */
function parseVersion(output) {
  const lines = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines[lines.length - 1] : null;
}

/**
 * Find oapi-codegen and require it to be the pinned version.
 *
 * Only the first copy found is considered: it is the one a person's shell
 * runs too, so silently skipping it for a later pinned copy would hide why
 * their own runs differ.
 *
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ path: string, version: string }}
 * @throws {Error} naming what was found and the install command
 */
function resolvePinnedOapiCodegen(env = process.env) {
  const pinned = config.oapiCodegen.version;
  const dirs = searchDirs(env);
  const found = dirs.map((dir) => path.join(dir, BINARY)).find(isExecutableFile);

  if (!found) {
    throw new Error(
      `oapi-codegen ${pinned} is required but no oapi-codegen was found on PATH or in ${goInstallDir(env)}. ` +
        `Install it with: ${installCommand()}`,
    );
  }

  let output;
  try {
    output = execFileSync(found, ["--version"], { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (err) {
    const details = err.stderr ? err.stderr.toString().trim() : err.message;
    throw new Error(
      `Could not read the version of oapi-codegen at ${found}: ${details}. ` +
        `Generation requires ${pinned}; install it with: ${installCommand()}`,
    );
  }

  const version = parseVersion(output);
  if (version !== pinned) {
    const installDir = goInstallDir(env);
    const foundDir = path.dirname(found);
    // Installing replaces the refused copy only when it is the one in the go
    // install directory; a copy elsewhere on PATH would be found first again.
    const afterInstall =
      path.resolve(foundDir) === path.resolve(installDir)
        ? `(it replaces the copy in ${installDir}), or put a ${pinned} copy earlier on PATH.`
        : `It installs into ${installDir}, which must then come before ${foundDir} on PATH; ` +
          `or put another ${pinned} copy earlier on PATH.`;
    throw new Error(
      `oapi-codegen at ${found} is ${version || "of an unknown version"}, but generation requires ${pinned}, ` +
        `the version the committed models and CI use; another version regenerates every model differently ` +
        `and can produce code that does not compile. ` +
        `Install the pinned version with: ${installCommand()} ${afterInstall}`,
    );
  }

  return { path: found, version };
}

module.exports = {
  installCommand,
  resolvePinnedOapiCodegen,
};
