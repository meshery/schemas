#!/usr/bin/env node
/**
 * check-dependents-go-version.js - Keep schemas' go line at or below the Go
 * that each downstream bump job runs.
 *
 * After a release, .github/workflows/notify-dependents.yml checks out each
 * dependent, sets up Go from the dependent's own go.mod with actions/setup-go
 * (which exports GOTOOLCHAIN=local) and runs `go get
 * github.com/meshery/schemas@<version>`. If schemas' go line is newer than
 * that Go, the bump fails with "requires go >= X (running go Y;
 * GOTOOLCHAIN=local)" and no bump pull request opens. This check reads the
 * go.mod files those bump jobs set up Go from and fails before merge
 * instead of after the release.
 *
 * Usage:
 *   node build/check-dependents-go-version.js
 *   make check-dependents-go-version
 */

const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const ROOT = path.join(__dirname, "..");
const WORKFLOW = path.join(ROOT, ".github", "workflows", "notify-dependents.yml");

/**
 * Read the go and toolchain lines of a go.mod file.
 * @param {string} text - go.mod contents
 * @returns {{go: string|null, toolchain: string|null}} versions without the
 *   "go" prefix on the toolchain name, e.g. {go: "1.26.4", toolchain: "1.27.1"}
 */
function parseGoMod(text) {
  // A directive may end in a // comment, which the go command ignores.
  const go = text.match(/^go\s+([^\s/]+)\s*(?:\/\/.*)?$/m);
  const toolchain = text.match(/^toolchain\s+go([^\s/]+)\s*(?:\/\/.*)?$/m);
  return { go: go ? go[1] : null, toolchain: toolchain ? toolchain[1] : null };
}

/**
 * Parse a Go version the way the go command orders them
 * (https://go.dev/doc/toolchain#version): 1.26 < 1.26rc1 < 1.26.0 < 1.26.4.
 * @param {string} version
 * @returns {number[]} a sortable tuple [major, minor, kind, n]
 */
function parseGoVersion(version) {
  const m = /^(\d+)\.(\d+)(?:\.(\d+)|rc(\d+))?$/.exec(version);
  if (!m) throw new Error(`not a Go version: ${JSON.stringify(version)}`);
  const [, major, minor, patch, rc] = m;
  if (patch !== undefined) return [Number(major), Number(minor), 2, Number(patch)];
  if (rc !== undefined) return [Number(major), Number(minor), 1, Number(rc)];
  return [Number(major), Number(minor), 0, 0];
}

/** @returns {number} negative, zero or positive as a is older, equal or newer than b */
function compareGoVersions(a, b) {
  const x = parseGoVersion(a);
  const y = parseGoVersion(b);
  for (let i = 0; i < x.length; i++) {
    if (x[i] !== y[i]) return x[i] - y[i];
  }
  return 0;
}

/**
 * The Go a bump job runs for a dependent module: actions/setup-go v6 reads the
 * toolchain line when there is one and the go line otherwise, then pins it
 * with GOTOOLCHAIN=local.
 */
function bumpJobGoVersion(goMod) {
  return goMod.toolchain ?? goMod.go;
}

/**
 * List the go.mod each bump job sets up Go from: its checked-out repository
 * and the go-version-file of its actions/setup-go step. A job that bumps a
 * nested module too (bump-meshery's server/policies/wasm) runs it on that
 * same Go, so the nested module's own go line does not decide the job's Go.
 * @param {object} workflow - parsed notify-dependents.yml
 * @returns {{job: string, repository: string, path: string}[]}
 */
function dependentModules(workflow) {
  const modules = [];
  for (const [job, spec] of Object.entries(workflow.jobs ?? {})) {
    const steps = spec.steps ?? [];
    const checkout = steps.find((s) => String(s.uses ?? "").startsWith("actions/checkout@") && s.with?.repository);
    const setupGo = steps.find((s) => String(s.uses ?? "").startsWith("actions/setup-go@"));
    if (!checkout || !setupGo) continue;
    const goModPath = setupGo.with?.["go-version-file"];
    if (!goModPath) throw new Error(`${job}: setup-go names no go-version-file to compare against`);
    modules.push({ job, repository: checkout.with.repository, path: goModPath });
  }
  return modules;
}

/**
 * Compare schemas' go line with each dependent module's bump-job Go.
 * @param {string} schemasGo - schemas' go line
 * @param {{job: string, repository: string, path: string, goMod: {go: string|null, toolchain: string|null}}[]} dependents
 * @returns {string[]} one message per dependent the go line is too new for
 */
function findTooNew(schemasGo, dependents) {
  const problems = [];
  for (const d of dependents) {
    const runs = bumpJobGoVersion(d.goMod);
    if (!runs) {
      problems.push(`${d.repository}/${d.path} has no go line to compare against`);
    } else if (compareGoVersions(schemasGo, runs) > 0) {
      problems.push(
        `${d.job}: ${d.repository}/${d.path} runs Go ${runs}, older than schemas' go ${schemasGo}`,
      );
    }
  }
  return problems;
}

// A stalled connection fails the step within this bound instead of holding
// the job until its own timeout.
const FETCH_TIMEOUT_MS = 15000;

async function fetchGoMod(repository, goModPath) {
  // HEAD resolves to the default branch, the one the bump job checks out.
  const url = `https://raw.githubusercontent.com/${repository}/HEAD/${goModPath}`;
  let res;
  let text;
  try {
    // The signal also bounds reading the body, so both stalls end here.
    res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    text = await res.text();
  } catch (err) {
    const why = err.name === "TimeoutError" ? `no answer within ${FETCH_TIMEOUT_MS / 1000}s` : err.message;
    throw new Error(`GET ${url} failed: ${why}`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${url} answered ${res.status} ${res.statusText}`);
  return text;
}

async function main() {
  const schemas = parseGoMod(fs.readFileSync(path.join(ROOT, "go.mod"), "utf-8"));
  if (!schemas.go) throw new Error("go.mod has no go line");
  const modules = dependentModules(yaml.load(fs.readFileSync(WORKFLOW, "utf-8")));
  if (modules.length === 0) throw new Error(`found no bump jobs in ${path.relative(ROOT, WORKFLOW)}`);

  const dependents = [];
  for (const m of modules) {
    const text = await fetchGoMod(m.repository, m.path);
    if (text === null) throw new Error(`${m.repository} has no ${m.path} on its default branch for ${m.job}'s setup-go`);
    const goMod = parseGoMod(text);
    console.log(`${m.repository}/${m.path}: bump job runs Go ${bumpJobGoVersion(goMod) ?? "(none)"}`);
    dependents.push({ ...m, goMod });
  }

  const problems = findTooNew(schemas.go, dependents);
  if (problems.length > 0) {
    console.error(`schemas' go line (go ${schemas.go}) is newer than the Go a release's bump job runs:`);
    for (const p of problems) console.error(`  - ${p}`);
    console.error(
      "Lower the go line in go.mod, or raise the dependents first. Pin the Go that builds schemas with the toolchain line instead.",
    );
    process.exit(1);
  }
  console.log(`schemas' go ${schemas.go} is at or below every dependent bump job's Go`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}

module.exports = { parseGoMod, parseGoVersion, compareGoVersions, bumpJobGoVersion, dependentModules, findTooNew };
