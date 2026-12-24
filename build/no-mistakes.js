#!/usr/bin/env node
// Runs no-mistakes with its pushes to and reads of its gate pinned to this
// worktree's own gate.
//
// no-mistakes pushes a run to the git remote named "no-mistakes" and looks the
// run up under the repo record of the directory it was started in. Worktrees
// of one checkout share one .git/config and so one remote URL. When the shared
// git directory is a bare repository, no-mistakes keeps a separate record and
// gate for every worktree, and each `no-mistakes init` repoints the one shared
// URL at its own gate. A run started from any other worktree then lands in
// that gate and runs under the wrong record.
//
// no-mistakes also reads the remote before it pushes (git ls-remote, to skip a
// push the gate already has), and a read follows the URL, not the push URL. So
// two settings go into the environment of this one process tree: a push URL,
// which outranks the shared URL for pushes, and a url.<gate>.insteadOf rewrite
// of the shared URL, which covers reads. Nothing shared is written.
//
// A no-mistakes command starts the daemon when it is down, and the daemon
// keeps the environment of the command that started it while it serves every
// worktree. So the daemon is brought up first, without the two settings, and
// only then does the command run with them.

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

const TOOL = "no-mistakes";
const REMOTE = "no-mistakes";

const USAGE = `Usage: node build/no-mistakes.js <no-mistakes arguments>

Runs no-mistakes with its pushes and reads pinned to the gate that \`no-mistakes status\`
reports for the current worktree, whatever the shared "${REMOTE}" remote URL
says. Every argument is passed to no-mistakes unchanged.

Examples:
  node build/no-mistakes.js init
  node build/no-mistakes.js axi run --intent "Add the widget construct"
  node build/no-mistakes.js axi status
  node build/no-mistakes.js axi respond --action approve
  node build/no-mistakes.js rerun
`;

const ANSI = /\u001b\[[0-9;]*m/g;

/**
 * Reads the gate no-mistakes has recorded for the current worktree.
 *
 * @returns {{ gate: string } | { uninitialized: true }}
 * @throws {Error} when the tool cannot be run or its answer names no gate.
 */
function readOwnGate({ cwd, env }) {
  const result = spawnSync(TOOL, ["status"], { cwd, env, encoding: "utf-8" });
  if (result.error) {
    throw new Error(`could not run \`${TOOL} status\`: ${result.error.message}`);
  }
  const output = `${result.stdout || ""}\n${result.stderr || ""}`.replace(ANSI, "");
  // A failed status is not an answer, whatever words its output holds.
  const match = result.status === 0 ? output.match(/^\s*gate:\s+(\S.*?)\s*$/m) : null;
  if (match) {
    const gate = match[1];
    if (!fs.existsSync(gate) || !fs.statSync(gate).isDirectory()) {
      throw new Error(`\`${TOOL} status\` names the gate ${gate}, which is not a directory`);
    }
    return { gate };
  }
  if (result.status === 0 && /not initialized/i.test(output)) {
    return { uninitialized: true };
  }
  throw new Error(
    `\`${TOOL} status\` (exit ${result.status}) did not name this worktree's gate:\n${output.trim()}`,
  );
}

/**
 * Starts the no-mistakes daemon with env when it is not running.
 *
 * @throws {Error} when its state cannot be read or the start fails.
 */
function ensureDaemon({ cwd, env }) {
  const status = spawnSync(TOOL, ["daemon", "status"], { cwd, env, encoding: "utf-8" });
  if (status.error) {
    throw new Error(`could not run \`${TOOL} daemon status\`: ${status.error.message}`);
  }
  const output = `${status.stdout || ""}\n${status.stderr || ""}`.replace(ANSI, "");
  if (status.status !== 0) {
    throw new Error(`\`${TOOL} daemon status\` failed (exit ${status.status}):\n${output.trim()}`);
  }
  if (/daemon not running/.test(output)) {
    const start = spawnSync(TOOL, ["daemon", "start"], { cwd, env, stdio: ["ignore", "inherit", "inherit"] });
    if (start.error || start.status !== 0) {
      throw new Error(`\`${TOOL} daemon start\` failed${start.error ? `: ${start.error.message}` : ` (exit ${start.status})`}`);
    }
    return;
  }
  if (!/daemon running/.test(output)) {
    throw new Error(`\`${TOOL} daemon status\` (exit ${status.status}) did not say whether the daemon runs:\n${output.trim()}`);
  }
}

/**
 * Reads every value git has for one key of the "no-mistakes" remote, as
 * written, from the repository config and from the caller's environment.
 *
 * @param {"url" | "pushurl"} key
 * @returns {string[]} empty when the key is unset.
 * @throws {Error} when git cannot read the config.
 */
function readRemoteValues(key, { cwd, env }) {
  const name = `remote.${REMOTE}.${key}`;
  const result = spawnSync("git", ["config", "--get-all", name], { cwd, env, encoding: "utf-8" });
  if (result.error) {
    throw new Error(`could not run git: ${result.error.message}`);
  }
  // git config exits 1 when the key is unset.
  if (result.status !== 0 && result.status !== 1) {
    throw new Error(`git config --get-all ${name} failed (exit ${result.status}): ${result.stderr.trim()}`);
  }
  return result.stdout.split("\n").filter((value) => value !== "");
}

/**
 * Refuses a remote that already has a push URL other than gate. Push URLs
 * add up: git pushes to every one of them, so the pin cannot displace it.
 *
 * @throws {Error} naming the push URLs in the way.
 */
function refuseOtherPushUrls(gate, context) {
  const others = readRemoteValues("pushurl", context).filter((url) => url !== gate);
  if (others.length > 0) {
    throw new Error(
      `remote.${REMOTE}.pushurl is already set to ${others.join(", ")}; git would push there as well as to ${gate}. Unset it and run again.`,
    );
  }
}

/**
 * Returns how many git config entries the caller passes through the
 * environment. git rejects a malformed count; so does this, by name.
 *
 * @throws {Error} when GIT_CONFIG_COUNT is not a whole number.
 */
function callerConfigCount(env) {
  const raw = env.GIT_CONFIG_COUNT || "0";
  if (!/^\d+$/.test(raw)) {
    throw new Error(`GIT_CONFIG_COUNT is not a count: ${raw}`);
  }
  return Number(raw);
}

/**
 * Returns env plus the git config entries that send every push to, and every
 * read of, the "no-mistakes" remote to gate alone. Entries a caller already
 * passed through GIT_CONFIG_COUNT are kept.
 */
function pinnedEnv(env, gate, sharedUrls) {
  const count = callerConfigCount(env);
  const entries = [[`remote.${REMOTE}.pushurl`, gate]];
  for (const url of sharedUrls) {
    if (url !== gate) {
      entries.push([`url.${gate}.insteadOf`, url]);
    }
  }
  const pinned = { ...env, GIT_CONFIG_COUNT: String(count + entries.length) };
  entries.forEach(([key, value], i) => {
    pinned[`GIT_CONFIG_KEY_${count + i}`] = key;
    pinned[`GIT_CONFIG_VALUE_${count + i}`] = value;
  });
  return pinned;
}

function main(args) {
  const cwd = process.cwd();
  const env = process.env;
  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    process.stdout.write(USAGE);
    return args.length === 0 ? 2 : 0;
  }

  let childEnv = env;
  try {
    const own = readOwnGate({ cwd, env });
    // Before init there is no gate to pin to, and no-mistakes itself refuses
    // every command that would push.
    if (!own.uninitialized) {
      callerConfigCount(env);
      refuseOtherPushUrls(own.gate, { cwd, env });
      ensureDaemon({ cwd, env });
      childEnv = pinnedEnv(env, own.gate, readRemoteValues("url", { cwd, env }));
    }
  } catch (err) {
    process.stderr.write(
      `build/no-mistakes.js: refusing to run \`${TOOL} ${args.join(" ")}\` without a pinned gate: ${err.message}\n`,
    );
    return 1;
  }

  const result = spawnSync(TOOL, args, { cwd, env: childEnv, stdio: "inherit" });
  if (result.error) {
    process.stderr.write(`build/no-mistakes.js: could not run \`${TOOL}\`: ${result.error.message}\n`);
    return 1;
  }
  if (result.signal) {
    process.stderr.write(`build/no-mistakes.js: \`${TOOL}\` was stopped by ${result.signal}\n`);
    return 1;
  }
  return result.status;
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}
