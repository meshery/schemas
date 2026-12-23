// Intent: a no-mistakes run started from one worktree pushes to that worktree's
// own gate, whatever gate the remote URL shared by all worktrees names (the
// defect: a run from one worktree landed in the gate another worktree's
// `no-mistakes init` had pointed the shared URL at).

const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { commandExists } = require("../build/lib/exec");

const WRAPPER = path.join(__dirname, "..", "build", "no-mistakes.js");
const BRANCH = "feature/pinned";
const skip = commandExists("git") ? false : "git is not installed";

// The stand-in answers `status` with the text in $STATUS_FILE and treats every
// other command as a run, handing the current branch to the remote named
// "no-mistakes" the way the real CLI does: it first asks the remote whether the
// branch is already at this commit, and pushes only when it is not.
const STAND_IN = `#!/bin/sh
if [ "$1" = "status" ]; then
  cat "$STATUS_FILE"
  exit 0
fi
head=$(git rev-parse HEAD)
at=$(git ls-remote no-mistakes "refs/heads/${BRANCH}" | cut -f1)
if [ "$at" = "$head" ]; then
  exit 0
fi
exec git push --quiet no-mistakes "HEAD:refs/heads/${BRANCH}"
`;

// `no-mistakes status` v1.106.1, read in an initialized worktree.
function statusNaming(worktree, gate) {
  return [
    `    repo:  ${worktree}`,
    "  remote:  https://github.com/meshery/schemas.git",
    `    gate:  ${gate}`,
    "  daemon:  ● running",
    "",
  ].join("\n");
}

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf-8" }).trim();
}

// One bare repository with two linked worktrees, a gate per worktree, and the
// shared remote URL naming the other worktree's gate.
function withSharedWorktrees(fn) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "schemas-nm-")));
  try {
    const seed = path.join(root, "seed");
    const shared = path.join(root, "shared.git");
    const own = { worktree: path.join(root, "own"), gate: path.join(root, "gates", "own.git") };
    const other = { worktree: path.join(root, "other"), gate: path.join(root, "gates", "other.git") };

    git(root, "init", "--quiet", "--initial-branch", "master", seed);
    git(seed, "-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "--quiet", "--allow-empty", "-m", "seed");
    git(root, "clone", "--quiet", "--bare", seed, shared);
    git(shared, "worktree", "add", "--quiet", "-b", BRANCH, own.worktree, "master");
    git(shared, "worktree", "add", "--quiet", "-b", "feature/other", other.worktree, "master");
    git(root, "init", "--quiet", "--bare", own.gate);
    git(root, "init", "--quiet", "--bare", other.gate);
    git(other.worktree, "remote", "add", "no-mistakes", other.gate);

    const bin = path.join(root, "bin");
    fs.mkdirSync(bin);
    fs.writeFileSync(path.join(bin, "no-mistakes"), STAND_IN, { mode: 0o755 });
    const statusFile = path.join(root, "status.txt");

    const run = (statusText) => {
      fs.writeFileSync(statusFile, statusText);
      return spawnSync(process.execPath, [WRAPPER, "axi", "run", "--intent", "pinned"], {
        cwd: own.worktree,
        encoding: "utf-8",
        env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, STATUS_FILE: statusFile },
      });
    };
    const branchesIn = (gate) => git(gate, "for-each-ref", "--format=%(refname)", "refs/heads");

    return fn({ own, other, run, branchesIn });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test("a run reaches its own worktree's gate when the shared remote URL names another worktree's gate", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    assert.equal(git(own.worktree, "remote", "get-url", "no-mistakes"), other.gate);

    const result = run(statusNaming(own.worktree, own.gate));

    assert.equal(result.status, 0, result.stderr);
    assert.equal(branchesIn(own.gate), `refs/heads/${BRANCH}`);
    assert.equal(branchesIn(other.gate), "");
    assert.equal(git(own.worktree, "config", "--get-all", "remote.no-mistakes.url"), other.gate);
  });
});

test("a run reaches its own worktree's gate when the other worktree's gate already holds the branch at the same commit", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    git(other.gate, "fetch", "--quiet", own.worktree, `HEAD:refs/heads/${BRANCH}`);

    const result = run(statusNaming(own.worktree, own.gate));

    assert.equal(result.status, 0, result.stderr);
    assert.equal(branchesIn(own.gate), `refs/heads/${BRANCH}`);
  });
});

test("a run is refused, and nothing is pushed, when status names no gate for the worktree", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    const result = run("  daemon:  ● running\n");

    assert.equal(result.status, 1);
    assert.match(result.stderr, /without a pinned gate/);
    assert.equal(branchesIn(own.gate), "");
    assert.equal(branchesIn(other.gate), "");
  });
});
