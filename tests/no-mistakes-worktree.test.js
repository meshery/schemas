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

// The stand-in answers `status` with the text in $STATUS_FILE and
// `daemon status` with the text in $DAEMON_FILE; `status` exits with
// $STATUS_EXIT when that is set. `daemon start` records the
// git config entries its environment carries and marks the daemon running. Every other command
// is a run. Like the real CLI, a run with the daemon down would start it with
// the run's own environment (exit 3 here), and it hands the current branch to
// the remote named "no-mistakes" by first asking the remote whether the branch
// is already at this commit, pushing only when it is not.
const STAND_IN = `#!/bin/sh
if [ "$1" = "status" ]; then
  cat "$STATUS_FILE"
  exit "\${STATUS_EXIT:-0}"
fi
if [ "$1 $2" = "daemon status" ]; then
  cat "$DAEMON_FILE"
  exit 0
fi
if [ "$1 $2" = "daemon start" ]; then
  env | grep -E "^GIT_CONFIG_(COUNT|KEY_|VALUE_)" > "$DAEMON_ENV_FILE"
  echo "  ● daemon running (pid 1)" > "$DAEMON_FILE"
  exit 0
fi
if grep -q "daemon not running" "$DAEMON_FILE"; then
  exit 3
fi
git config --get schemas.caller > "$CALLER_FILE"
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

// git and the wrapper must find each repository from its directory. Under a
// git hook the caller's GIT_DIR and its companions would point every command
// here at the caller's repository instead, and the fixture would commit there.
// The fixture also starts from a caller that passes no git config of its own.
const fixtureEnv = { ...process.env };
for (const name of Object.keys(fixtureEnv)) {
  if (
    /^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|NAMESPACE|PREFIX)$/.test(name) ||
    /^GIT_CONFIG_(COUNT$|KEY_|VALUE_)/.test(name)
  ) {
    delete fixtureEnv[name];
  }
}

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf-8", env: fixtureEnv }).trim();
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
    const daemonFile = path.join(root, "daemon.txt");
    const daemonEnvFile = path.join(root, "daemon-env.txt");
    const callerFile = path.join(root, "caller.txt");

    // The two answers of `no-mistakes daemon status` v1.106.1.
    const env = { ...fixtureEnv, PATH: `${bin}${path.delimiter}${fixtureEnv.PATH}`, STATUS_FILE: statusFile, DAEMON_FILE: daemonFile, DAEMON_ENV_FILE: daemonEnvFile, CALLER_FILE: callerFile };
    const run = (statusText, daemonText = "  ● daemon running (pid 1998061)\n", extraEnv = {}) => {
      fs.writeFileSync(statusFile, statusText);
      fs.writeFileSync(daemonFile, daemonText);
      return spawnSync(process.execPath, [WRAPPER, "axi", "run", "--intent", "pinned"], {
        cwd: own.worktree,
        encoding: "utf-8",
        env: { ...env, ...extraEnv },
      });
    };
    const branchesIn = (gate) => git(gate, "for-each-ref", "--format=%(refname)", "refs/heads");

    return fn({ own, other, run, branchesIn, daemonEnvFile, callerFile });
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

test("a run is refused, and nothing is pushed, when the remote already has a push URL naming another gate", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    git(own.worktree, "config", "remote.no-mistakes.pushurl", other.gate);

    const result = run(statusNaming(own.worktree, own.gate));

    assert.equal(result.status, 1);
    assert.match(result.stderr, /pushurl is already set/);
    assert.equal(branchesIn(own.gate), "");
    assert.equal(branchesIn(other.gate), "");
  });
});

test("a run is refused, and nothing is pushed, when status names a gate but fails", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    const result = run(statusNaming(own.worktree, own.gate), undefined, { STATUS_EXIT: "1" });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /without a pinned gate/);
    assert.equal(branchesIn(own.gate), "");
    assert.equal(branchesIn(other.gate), "");
  });
});

test("git config the caller passes through the environment still reaches a pinned run", { skip }, () => {
  withSharedWorktrees(({ own, run, branchesIn, callerFile }) => {
    const result = run(statusNaming(own.worktree, own.gate), undefined, {
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "schemas.caller",
      GIT_CONFIG_VALUE_0: "kept",
    });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(callerFile, "utf-8"), "kept\n");
    assert.equal(branchesIn(own.gate), `refs/heads/${BRANCH}`);
  });
});

test("a run is refused when the caller's GIT_CONFIG_COUNT is not a number", { skip }, () => {
  withSharedWorktrees(({ own, other, run, branchesIn }) => {
    const result = run(statusNaming(own.worktree, own.gate), undefined, { GIT_CONFIG_COUNT: "2abc" });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /GIT_CONFIG_COUNT is not a count: 2abc/);
    assert.equal(branchesIn(own.gate), "");
    assert.equal(branchesIn(other.gate), "");
  });
});

test("a daemon that is down is started without the pin, before the pinned run", { skip }, () => {
  withSharedWorktrees(({ own, run, branchesIn, daemonEnvFile }) => {
    const result = run(statusNaming(own.worktree, own.gate), "  ○ daemon not running\n");

    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(daemonEnvFile, "utf-8"), "");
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
