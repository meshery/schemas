#!/usr/bin/env node
/**
 * openapi-compat-report.js - Advisory OpenAPI compatibility report
 *
 * Compares the Meshery OpenAPI bundle (_openapi_build/meshery_openapi.yml)
 * built from a base revision with the one built from the working tree, and
 * reports the changes that could break existing API clients. The comparison
 * is done by oasdiff, pinned in build/lib/config.js.
 *
 * The report is advisory: a report with breaking changes, or one that could
 * not compare, still exits 0, so intentional changes and migrations stay
 * possible. Only a usage error or a failure of the tooling itself exits 1.
 *
 * See docs/schema-tooling.md#openapi-compatibility-report.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const config = require("./lib/config");
const paths = require("./lib/paths");

const STATUS = Object.freeze({
  clean: "clean",
  breaking: "breaking",
  notCompared: "not-compared",
});

const NOT_COMPARED = Object.freeze({
  baselineUnavailable: "baseline-unavailable",
  baselineInvalid: "baseline-invalid",
  revisionInvalid: "revision-invalid",
});

// oasdiff's numeric levels in `--format json` output.
const SEVERITY_BY_LEVEL = Object.freeze({ 3: "error", 2: "warning", 1: "info" });

// A GitHub step summary holds at most 1 MiB, and a table this long is no
// longer read row by row; the heading still carries the full count.
const MAX_REPORT_ROWS = 200;

// Enough of a failed command's output to name its cause without flooding
// the report.
const MAX_DETAIL_LINES = 15;

const HELP = `Advisory report of breaking changes in the Meshery OpenAPI bundle.

Compares _openapi_build/meshery_openapi.yml as built from a base revision
with the one built from the working tree, using oasdiff ${config.openapiCompat.version}.
Removed endpoints, removed request enum values, newly required request
properties and other changes that can break existing clients are listed.
Description edits and new optional request properties are not.

The report is advisory and exits 0 whether or not breaking changes are
found. A baseline that is unavailable or invalid is reported as
"No comparison was made", never as a clean result. Exit status 1 means a
usage error or a failure of the tooling itself (for example, Go missing).

Usage:
  node build/openapi-compat-report.js --base-ref <revision> [options]
  node build/openapi-compat-report.js --base-bundle <file> [options]

Options:
  --base-ref <revision>      Git revision to build the baseline bundle from
                             (branch, tag or commit SHA). Its build/ and
                             schemas/ trees are bundled in a temporary folder
                             with the dependencies installed in this checkout.
  --base-bundle <file>       Use an already bundled baseline instead of
                             building one from a revision.
  --revision-bundle <file>   Proposed bundle to compare. Defaults to
                             ${config.paths.mesheryOpenapi}; build it first
                             with "make bundle-openapi".
  --summary-file <file>      Also append the Markdown report to this file,
                             such as "$GITHUB_STEP_SUMMARY" in GitHub Actions.
  -h, --help                 Show this help.

Examples:
  # Compare the working tree with master (builds the proposed bundle first)
  make openapi-compat-report BASE_REF=origin/master

  # Compare with a release tag after bundling by hand
  make bundle-openapi
  node build/openapi-compat-report.js --base-ref v1.0.5

  # Compare two bundles that already exist and keep the report
  node build/openapi-compat-report.js \\
    --base-bundle /tmp/base/meshery_openapi.yml \\
    --revision-bundle _openapi_build/meshery_openapi.yml \\
    --summary-file compat-report.md
`;

class UsageError extends Error {}

function parseArgs(argv) {
  const options = {};
  const valueFlags = {
    "--base-ref": "baseRef",
    "--base-bundle": "baseBundle",
    "--revision-bundle": "revisionBundle",
    "--summary-file": "summaryFile",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      options.help = true;
      continue;
    }
    const [flag, inlineValue] = arg.split(/=(.*)/s, 2);
    const key = valueFlags[flag];
    if (!key) {
      throw new UsageError(`Unknown argument: ${arg}`);
    }
    const value = inlineValue !== undefined ? inlineValue : argv[++i];
    if (value === undefined) {
      throw new UsageError(`${flag} needs a value`);
    }
    options[key] = value;
  }
  return options;
}

// The bundler colors its log lines, and a failed command's output is quoted
// in a Markdown report, where the color codes would show as stray characters.
const ANSI_COLOR = /\x1b\[[0-9;]*m/g;

function tail(text, maxLines = MAX_DETAIL_LINES) {
  const lines = String(text || "")
    .replace(ANSI_COLOR, "")
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);
  return lines.slice(-maxLines).join("\n");
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf-8",
    maxBuffer: 256 * 1024 * 1024,
    ...options,
  });
  if (result.error) {
    throw new Error(`Could not run ${command}: ${result.error.message}`);
  }
  return result;
}

let oasdiffBinaryPath;

/**
 * Install the pinned oasdiff into a temporary folder, once per process.
 *
 * `go install <module>@<version>` resolves the exact version through the Go
 * checksum database and leaves go.mod untouched, so the pin cannot move the
 * kin-openapi version the validator builds against.
 *
 * Installing before any comparison keeps a tool that cannot be fetched or
 * built (no network, a blocked module proxy) a failure of this command: run
 * through `go run`, that failure would be indistinguishable from oasdiff
 * refusing a bundle and would be reported as an invalid baseline.
 */
function oasdiffBinary() {
  if (oasdiffBinaryPath) {
    return oasdiffBinaryPath;
  }
  const { module: toolModule, version } = config.openapiCompat;
  const binDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-compat-oasdiff-"));
  process.on("exit", () => fs.rmSync(binDir, { recursive: true, force: true }));

  const installed = run("go", ["install", `${toolModule}@${version}`], {
    env: { ...process.env, GOBIN: binDir },
  });
  if (installed.status !== 0) {
    throw new Error(`Could not install oasdiff ${version} with "go install":\n${tail(installed.stderr)}`);
  }
  oasdiffBinaryPath = path.join(binDir, process.platform === "win32" ? "oasdiff.exe" : "oasdiff");
  return oasdiffBinaryPath;
}

function runOasdiff(args) {
  return run(oasdiffBinary(), args);
}

function oasdiffBreaking(baseBundle, revisionBundle) {
  return runOasdiff([
    "breaking",
    baseBundle,
    revisionBundle,
    "--format",
    "json",
    // The proposed bundle comes from the pull request; a bundle is
    // self-contained, so an external $ref in it is never legitimate.
    "--allow-external-refs=false",
  ]);
}

function notCompared(reason, detail, extra = {}) {
  return { status: STATUS.notCompared, reason, detail, findings: [], ...extra };
}

/**
 * Compare two bundle files.
 *
 * oasdiff exits non-zero without saying which side it could not load, so on
 * a failure each bundle is loaded on its own (compared with itself) to tell
 * an invalid baseline from an invalid proposed bundle from a broken tool.
 */
function compareBundles({ baseBundle, revisionBundle }) {
  if (!paths.fileExists(baseBundle)) {
    return notCompared(NOT_COMPARED.baselineInvalid, `The baseline bundle does not exist: ${baseBundle}`);
  }
  if (!paths.fileExists(revisionBundle)) {
    throw new UsageError(
      `The proposed bundle does not exist: ${revisionBundle}. Run "make bundle-openapi" first.`,
    );
  }

  const diff = oasdiffBreaking(baseBundle, revisionBundle);
  if (diff.status !== 0) {
    const baseAlone = oasdiffBreaking(baseBundle, baseBundle);
    if (baseAlone.status !== 0) {
      return notCompared(NOT_COMPARED.baselineInvalid, tail(baseAlone.stderr));
    }
    const revisionAlone = oasdiffBreaking(revisionBundle, revisionBundle);
    if (revisionAlone.status !== 0) {
      return notCompared(NOT_COMPARED.revisionInvalid, tail(revisionAlone.stderr));
    }
    throw new Error(`oasdiff failed on two bundles that each load:\n${tail(diff.stderr)}`);
  }

  let changes;
  try {
    changes = JSON.parse(diff.stdout.trim() || "[]");
  } catch (err) {
    throw new Error(`oasdiff printed output that is not JSON: ${err.message}`);
  }
  if (!Array.isArray(changes)) {
    throw new Error("oasdiff printed JSON that is not a list of changes");
  }

  const findings = changes.map((change) => ({
    id: change.id,
    severity: SEVERITY_BY_LEVEL[change.level] || String(change.level),
    operation: change.operation || "",
    path: change.path || "",
    text: change.text || "",
  }));

  return {
    status: findings.length > 0 ? STATUS.breaking : STATUS.clean,
    findings,
  };
}

/**
 * Build the Meshery bundle of a base revision in a temporary folder.
 *
 * Only build/ and schemas/ are extracted: they are all the bundler reads.
 * The base's own bundler runs, so a change to the bundler itself shows up as
 * a difference between the two bundles. Dependencies come from this
 * checkout's node_modules.
 *
 * @returns {{bundle: string, sha: string, cleanup: Function} | {failure: object}}
 */
function buildBaseBundle({ baseRef, repoRoot = paths.getProjectRoot() }) {
  const resolved = run("git", ["rev-parse", "--verify", "--quiet", "--end-of-options", `${baseRef}^{commit}`], { cwd: repoRoot });
  if (resolved.status !== 0) {
    return {
      failure: notCompared(
        NOT_COMPARED.baselineUnavailable,
        `The base revision "${baseRef}" is not in this checkout. Fetch it and run the report again.`,
      ),
    };
  }
  const sha = resolved.stdout.trim();

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "openapi-compat-base-"));
  const cleanup = () => fs.rmSync(workDir, { recursive: true, force: true });
  const invalid = (detail) => {
    cleanup();
    return { failure: notCompared(NOT_COMPARED.baselineInvalid, detail, { baseSha: sha }) };
  };

  try {
    const archivePath = path.join(workDir, "base.tar");
    const archive = run("git", ["archive", "--format=tar", "-o", archivePath, sha, "build", "schemas"], {
      cwd: repoRoot,
    });
    if (archive.status !== 0) {
      return invalid(`The base revision has no build/ and schemas/ trees to bundle:\n${tail(archive.stderr)}`);
    }
    const treeDir = path.join(workDir, "tree");
    fs.mkdirSync(treeDir);
    const extract = run("tar", ["-xf", archivePath, "-C", treeDir]);
    if (extract.status !== 0) {
      throw new Error(`Could not extract the base revision:\n${tail(extract.stderr)}`);
    }

    const nodeModules = path.join(repoRoot, "node_modules");
    if (!paths.dirExists(nodeModules)) {
      throw new UsageError('node_modules is missing. Run "npm ci" first.');
    }
    fs.symlinkSync(nodeModules, path.join(treeDir, "node_modules"), "dir");

    const bundlerScript = path.join(treeDir, "build", "bundle-openapi.js");
    if (!paths.fileExists(bundlerScript)) {
      return invalid("The base revision has no build/bundle-openapi.js.");
    }
    const bundled = run(process.execPath, [bundlerScript], { cwd: treeDir });
    if (bundled.status !== 0) {
      return invalid(
        // The error is on standard error; standard output is progress lines
        // that would push it out of the quoted tail.
        `Bundling the base revision failed:\n${tail(bundled.stderr) || tail(bundled.stdout)}`,
      );
    }
    const bundle = path.join(treeDir, config.paths.mesheryOpenapi);
    if (!paths.fileExists(bundle)) {
      return invalid(`Bundling the base revision produced no ${config.paths.mesheryOpenapi}.`);
    }
    return { bundle, sha, cleanup };
  } catch (err) {
    cleanup();
    throw err;
  }
}

/**
 * Produce the report result for the given options (see HELP).
 */
function createReport({ baseRef, baseBundle, revisionBundle, repoRoot = paths.getProjectRoot() }) {
  const revision = revisionBundle || path.join(repoRoot, config.paths.mesheryOpenapi);
  const base = { ref: baseRef, bundle: baseBundle };

  if (baseBundle) {
    return { ...compareBundles({ baseBundle, revisionBundle: revision }), base };
  }

  const built = buildBaseBundle({ baseRef, repoRoot });
  if (built.failure) {
    return { ...built.failure, base: { ...base, sha: built.failure.baseSha } };
  }
  try {
    return {
      ...compareBundles({ baseBundle: built.bundle, revisionBundle: revision }),
      base: { ...base, sha: built.sha },
    };
  } finally {
    built.cleanup();
  }
}

function describeBase(base) {
  if (base.ref) {
    const short = base.sha ? ` (\`${base.sha.slice(0, 12)}\`)` : "";
    return `Meshery OpenAPI bundle (\`${config.paths.mesheryOpenapi}\`) of the base revision \`${base.ref}\`${short}`;
  }
  return `baseline bundle \`${base.bundle}\``;
}

function tableCell(text) {
  return String(text).replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}

function countBySeverity(findings) {
  const counts = {};
  for (const finding of findings) {
    counts[finding.severity] = (counts[finding.severity] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([severity, count]) => `${count} ${severity}`)
    .join(", ");
}

const NOT_COMPARED_HEADLINE = Object.freeze({
  [NOT_COMPARED.baselineUnavailable]: "the baseline is unavailable",
  [NOT_COMPARED.baselineInvalid]: "the baseline is invalid",
  [NOT_COMPARED.revisionInvalid]: "the proposed bundle is invalid",
});

/**
 * One-line outcome, used for the report's lead and the CI annotation.
 */
function headline(result) {
  if (result.status === STATUS.notCompared) {
    return `No comparison was made: ${NOT_COMPARED_HEADLINE[result.reason]}.`;
  }
  if (result.status === STATUS.clean) {
    return "No breaking changes found.";
  }
  const count = result.findings.length;
  return `${count} breaking ${count === 1 ? "change" : "changes"} found (${countBySeverity(result.findings)}).`;
}

function renderReport(result) {
  const { version } = config.openapiCompat;
  const lines = ["## OpenAPI compatibility report (advisory)", ""];

  if (result.status === STATUS.notCompared) {
    lines.push(
      `**${headline(result)}**`,
      "",
      `The ${describeBase(result.base)} could not be compared with the proposed bundle. ` +
        "This is not a clean result: breaking changes, if any, were not looked for.",
      "",
      "```text",
      result.detail,
      "```",
      "",
    );
    return lines.join("\n");
  }

  lines.push(
    `Compared the ${describeBase(result.base)} with the proposed bundle, using oasdiff ${version}.`,
    "",
    `**${headline(result)}**`,
    "",
  );

  if (result.status === STATUS.clean) {
    return lines.join("\n");
  }

  lines.push(
    "These changes can break existing API clients. The report is advisory and does not block the merge: " +
      "if a change is intended, plan its migration (a new API version, or coordinated consumer updates) before merging.",
    "",
    "| Severity | Operation | Change | Rule |",
    "|---|---|---|---|",
  );
  for (const finding of result.findings.slice(0, MAX_REPORT_ROWS)) {
    const operation = [finding.operation, finding.path].filter(Boolean).join(" ");
    lines.push(
      `| ${finding.severity} | \`${tableCell(operation)}\` | ${tableCell(finding.text)} | \`${tableCell(finding.id)}\` |`,
    );
  }
  if (result.findings.length > MAX_REPORT_ROWS) {
    lines.push(
      "",
      `Showing the first ${MAX_REPORT_ROWS} of ${result.findings.length} changes. Run \`make openapi-compat-report\` locally for the rest.`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * A GitHub Actions workflow command that puts the outcome on the run page,
 * so a report that found something (or compared nothing) is not mistaken
 * for a quiet pass. Message data must have %, CR and LF escaped.
 */
function githubAnnotation(result) {
  const level = result.status === STATUS.clean ? "notice" : "warning";
  const message = headline(result).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  return `::${level} title=OpenAPI compatibility report (advisory)::${message}`;
}

function main(argv) {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write(HELP);
    return;
  }
  if (Boolean(options.baseRef) === Boolean(options.baseBundle)) {
    throw new UsageError("Give exactly one of --base-ref or --base-bundle.");
  }

  const result = createReport(options);
  const report = renderReport(result);

  process.stdout.write(`${report}\n`);
  if (options.summaryFile) {
    fs.appendFileSync(options.summaryFile, `${report}\n`, "utf-8");
  }
  if (process.env.GITHUB_ACTIONS === "true") {
    process.stdout.write(`${githubAnnotation(result)}\n`);
  }
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    if (err instanceof UsageError) {
      process.stderr.write(`${err.message}\n\nRun "node build/openapi-compat-report.js --help" for usage.\n`);
    } else {
      process.stderr.write(`OpenAPI compatibility report failed: ${err.stack || err.message}\n`);
    }
    process.exit(1);
  }
}

module.exports = {
  STATUS,
  NOT_COMPARED,
  MAX_REPORT_ROWS,
  UsageError,
  parseArgs,
  compareBundles,
  buildBaseBundle,
  createReport,
  renderReport,
  headline,
  githubAnnotation,
};
