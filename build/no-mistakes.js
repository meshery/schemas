#!/usr/bin/env node
// Runs no-mistakes with its gate push pinned to this worktree's own gate.
//
// no-mistakes pushes a run to the git remote named "no-mistakes" and looks the
// run up under the repo record of the directory it was started in. Worktrees
// of one checkout share one .git/config and so one remote URL. When the shared
// git directory is a bare repository, no-mistakes keeps a separate record and
// gate for every worktree, and each `no-mistakes init` repoints the one shared
// URL at its own gate. A run started from any other worktree then lands in
// that gate and runs under the wrong record.
//
// A push URL given through the environment outranks the shared URL for this
// one process tree, so nothing shared is written and no other worktree is
// affected.

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

const TOOL = "no-mistakes";
const REMOTE = "no-mistakes";

const USAGE = `Usage: node build/no-mistakes.js <no-mistakes arguments>

Runs no-mistakes with its push pinned to the gate that \`no-mistakes status\`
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
  const match = output.match(/^\s*gate:\s+(\S.*?)\s*$/m);
  if (match) {
    const gate = match[1];
    if (!fs.existsSync(gate) || !fs.statSync(gate).isDirectory()) {
      throw new Error(`\`${TOOL} status\` names the gate ${gate}, which is not a directory`);
    }
    return { gate };
  }
  if (/not initialized/i.test(output)) {
    return { uninitialized: true };
  }
  throw new Error(
    `\`${TOOL} status\` (exit ${result.status}) did not name this worktree's gate:\n${output.trim()}`,
  );
}

/**
 * Returns env plus one git config entry that sends pushes to the "no-mistakes"
 * remote to gate alone. Entries a caller already passed through
 * GIT_CONFIG_COUNT are kept.
 */
function pinnedEnv(env, gate) {
  const count = Number.parseInt(env.GIT_CONFIG_COUNT || "0", 10);
  if (!Number.isInteger(count) || count < 0) {
    throw new Error(`GIT_CONFIG_COUNT is not a count: ${env.GIT_CONFIG_COUNT}`);
  }
  return {
    ...env,
    GIT_CONFIG_COUNT: String(count + 1),
    [`GIT_CONFIG_KEY_${count}`]: `remote.${REMOTE}.pushurl`,
    [`GIT_CONFIG_VALUE_${count}`]: gate,
  };
}

function main(args, { cwd = process.cwd(), env = process.env } = {}) {
  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    process.stdout.write(USAGE);
    return args.length === 0 ? 2 : 0;
  }

  let own;
  try {
    own = readOwnGate({ cwd, env });
  } catch (err) {
    process.stderr.write(
      `build/no-mistakes.js: refusing to run \`${TOOL} ${args.join(" ")}\` without a pinned gate: ${err.message}\n`,
    );
    return 1;
  }

  // Before init there is no gate to pin to, and no-mistakes itself refuses
  // every command that would push.
  const childEnv = own.uninitialized ? env : pinnedEnv(env, own.gate);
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

module.exports = { main, pinnedEnv, readOwnGate };
