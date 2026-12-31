const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const yaml = require("js-yaml");

const { commandExists } = require("../build/lib/exec");
const {
  STATUS,
  NOT_COMPARED,
  MAX_REPORT_ROWS,
  compareBundles,
  buildBaseBundle,
  createReport,
  renderReport,
  githubAnnotation,
} = require("../build/openapi-compat-report");

// When the suite runs from a git hook, these point every git call at the
// hook's repository instead of the temporary ones the tests create.
for (const name of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"]) {
  delete process.env[name];
}

const repoRoot = path.resolve(__dirname, "..");
const script = path.join(repoRoot, "build", "openapi-compat-report.js");

// These tests run the real pinned oasdiff: what counts as breaking is its
// judgment, so a stand-in would only test the stand-in.
const skip = commandExists("go") ? false : "go is not installed";

function baseSpec() {
  return {
    openapi: "3.0.0",
    info: { title: "Compatibility fixture", version: "1.0.0" },
    paths: {
      "/api/widgets": {
        get: {
          operationId: "getWidgets",
          description: "List widgets.",
          parameters: [{ name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"] } }],
          responses: { 200: { description: "ok" } },
        },
        post: {
          operationId: "createWidget",
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    kind: { type: "string", enum: ["small", "large"] },
                  },
                },
              },
            },
          },
          responses: { 201: { description: "created" } },
        },
      },
      "/api/gadgets": {
        get: { operationId: "getGadgets", responses: { 200: { description: "ok" } } },
      },
    },
  };
}

function widgetPayload(spec) {
  return spec.paths["/api/widgets"].post.requestBody.content["application/json"].schema;
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schemas-openapi-compat-"));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function writeSpec(dir, name, spec) {
  const file = path.join(dir, name);
  fs.writeFileSync(file, yaml.dump(spec), "utf-8");
  return file;
}

function compareEdited(edit) {
  return withTempDir((dir) => {
    const revision = baseSpec();
    edit(revision);
    return createReport({
      baseBundle: writeSpec(dir, "base.yml", baseSpec()),
      revisionBundle: writeSpec(dir, "revision.yml", revision),
    });
  });
}

function findingFor(result, id) {
  return result.findings.find((finding) => finding.id === id);
}

test("a removed endpoint is reported", { skip }, () => {
  const result = compareEdited((spec) => {
    delete spec.paths["/api/gadgets"];
  });

  assert.equal(result.status, STATUS.breaking);
  const finding = findingFor(result, "api-path-removed-without-deprecation");
  assert.ok(finding, JSON.stringify(result.findings));
  assert.equal(finding.path, "/api/gadgets");
  assert.equal(finding.operation, "GET");
  assert.equal(finding.severity, "error");
  assert.match(renderReport(result), /\| error \| `GET \/api\/gadgets` \|/);
});

test("a removed operation on a path that stays is reported", { skip }, () => {
  const result = compareEdited((spec) => {
    delete spec.paths["/api/widgets"].post;
  });

  assert.equal(result.status, STATUS.breaking);
  assert.deepEqual(
    result.findings.map((finding) => `${finding.operation} ${finding.path}`),
    ["POST /api/widgets"],
  );
});

test("removed request enum values are reported for parameters and body properties", { skip }, () => {
  const result = compareEdited((spec) => {
    spec.paths["/api/widgets"].get.parameters[0].schema.enum = ["asc"];
    widgetPayload(spec).properties.kind.enum = ["small"];
  });

  assert.equal(result.status, STATUS.breaking);
  assert.match(findingFor(result, "request-parameter-enum-value-removed").text, /`desc`/);
  assert.match(findingFor(result, "request-property-enum-value-removed").text, /`large`/);
});

test("newly required request properties are reported", { skip }, () => {
  const result = compareEdited((spec) => {
    const payload = widgetPayload(spec);
    payload.required = ["name", "color"];
    payload.properties.color = { type: "string" };
  });

  assert.equal(result.status, STATUS.breaking);
  assert.match(findingFor(result, "request-property-became-required").text, /`name`/);
  assert.match(findingFor(result, "new-required-request-property").text, /`color`/);
  assert.match(renderReport(result), /\*\*2 breaking changes found \(2 error\)\.\*\*/);
});

test("description-only edits and new optional request properties are not breaking", { skip }, () => {
  const result = compareEdited((spec) => {
    spec.paths["/api/widgets"].get.description = "List every widget in the workspace.";
    spec.info.description = "Now with a description.";
    widgetPayload(spec).properties.color = { type: "string", description: "Optional color." };
  });

  assert.equal(result.status, STATUS.clean);
  assert.deepEqual(result.findings, []);
});

test("unchanged bundles produce a clean report that says a comparison ran", { skip }, () => {
  const result = compareEdited(() => {});

  assert.equal(result.status, STATUS.clean);
  const report = renderReport(result);
  assert.match(report, /Compared the baseline bundle `[^`]+base\.yml` with the proposed bundle, using oasdiff v/);
  assert.match(report, /\*\*No breaking changes found\.\*\*/);
  assert.match(githubAnnotation(result), /^::notice /);
});

test("a base revision that is not in the checkout is not presented as a comparison", { skip }, () => {
  const result = withTempDir((dir) =>
    createReport({
      baseRef: "refs/heads/openapi-compat-test-no-such-branch",
      revisionBundle: writeSpec(dir, "revision.yml", baseSpec()),
    }),
  );

  assert.equal(result.status, STATUS.notCompared);
  assert.equal(result.reason, NOT_COMPARED.baselineUnavailable);
  const report = renderReport(result);
  assert.match(report, /\*\*No comparison was made: the baseline is unavailable\.\*\*/);
  assert.match(report, /This is not a clean result/);
  assert.doesNotMatch(report, /No breaking changes found/);
  assert.match(githubAnnotation(result), /^::warning .*No comparison was made/);
});

test("a baseline bundle that does not parse is reported as an invalid baseline", { skip }, () => {
  const result = withTempDir((dir) => {
    const broken = path.join(dir, "base.yml");
    fs.writeFileSync(broken, "paths: [unclosed\n", "utf-8");
    return compareBundles({ baseBundle: broken, revisionBundle: writeSpec(dir, "revision.yml", baseSpec()) });
  });

  assert.equal(result.status, STATUS.notCompared);
  assert.equal(result.reason, NOT_COMPARED.baselineInvalid);
  assert.match(result.detail, /base\.yml/);
});

test("a proposed bundle that does not parse is told apart from an invalid baseline", { skip }, () => {
  const result = withTempDir((dir) => {
    const broken = path.join(dir, "revision.yml");
    fs.writeFileSync(broken, "paths: [unclosed\n", "utf-8");
    return compareBundles({ baseBundle: writeSpec(dir, "base.yml", baseSpec()), revisionBundle: broken });
  });

  assert.equal(result.status, STATUS.notCompared);
  assert.equal(result.reason, NOT_COMPARED.revisionInvalid);
  assert.match(renderReport({ ...result, base: { ref: "master" } }), /the proposed bundle is invalid/);
});

function git(cwd, ...args) {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf-8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

// A stand-in repository whose bundler is a few lines, so the base-revision
// path (resolve, extract, bundle in a temporary folder) is exercised without
// bundling the whole schema set twice.
function withBaseRepo(bundlerSource, fn) {
  return withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "build"));
    fs.mkdirSync(path.join(dir, "schemas"));
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.writeFileSync(path.join(dir, "build", "bundle-openapi.js"), bundlerSource, "utf-8");
    fs.writeFileSync(path.join(dir, "schemas", "base.json"), JSON.stringify(baseSpec()), "utf-8");
    git(dir, "init", "--quiet");
    git(dir, "add", "build", "schemas");
    git(dir, "commit", "--quiet", "--no-gpg-sign", "-m", "base");
    return fn(dir);
  });
}

const copyingBundler = `
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
fs.mkdirSync(path.join(root, "_openapi_build"), { recursive: true });
fs.copyFileSync(path.join(root, "schemas", "base.json"), path.join(root, "_openapi_build", "meshery_openapi.yml"));
`;

test("the baseline is bundled from the base revision, not from the working tree", { skip }, () => {
  withBaseRepo(copyingBundler, (dir) => {
    const baseSha = git(dir, "rev-parse", "HEAD");
    const edited = baseSpec();
    delete edited.paths["/api/gadgets"];
    fs.writeFileSync(path.join(dir, "schemas", "base.json"), JSON.stringify(edited), "utf-8");
    git(dir, "commit", "--quiet", "--no-gpg-sign", "-am", "remove gadgets");

    const result = createReport({
      baseRef: baseSha,
      repoRoot: dir,
      revisionBundle: path.join(dir, "schemas", "base.json"),
    });

    assert.equal(result.status, STATUS.breaking);
    assert.equal(result.base.sha, baseSha);
    assert.deepEqual(
      result.findings.map((finding) => finding.path),
      ["/api/gadgets"],
    );
    assert.match(
      renderReport(result),
      new RegExp(`Compared the Meshery OpenAPI bundle .* of the base revision \`${baseSha}\` \\(\`${baseSha.slice(0, 12)}\`\\)`),
    );
  });
});

test("the temporary base tree is removed after its bundle is used", { skip }, () => {
  withBaseRepo(copyingBundler, (dir) => {
    const built = buildBaseBundle({ baseRef: "HEAD", repoRoot: dir });
    assert.ok(fs.existsSync(built.bundle));
    built.cleanup();
    assert.equal(fs.existsSync(built.bundle), false);
  });
});

test("a base revision whose bundle cannot be built is reported as an invalid baseline", { skip }, () => {
  const failingBundler = `
for (let i = 0; i < 40; i++) console.log("\\x1b[36mBundling construct " + i + "\\x1b[0m");
console.error("\\x1b[31mschema merge exploded\\x1b[0m");
process.exit(3);
`;
  withBaseRepo(failingBundler, (dir) => {
    const result = createReport({
      baseRef: "HEAD",
      repoRoot: dir,
      revisionBundle: path.join(dir, "schemas", "base.json"),
    });

    assert.equal(result.status, STATUS.notCompared);
    assert.equal(result.reason, NOT_COMPARED.baselineInvalid);
    assert.equal(result.detail, "Bundling the base revision failed:\nschema merge exploded");
    const report = renderReport(result);
    assert.match(report, /\*\*No comparison was made: the baseline is invalid\.\*\*/);
    assert.doesNotMatch(report, /No breaking changes found/);
  });
});

test("a long report is cut to a readable table and says how many changes there are", () => {
  const findings = Array.from({ length: MAX_REPORT_ROWS + 5 }, (_, index) => ({
    id: "api-path-removed-without-deprecation",
    severity: "error",
    operation: "GET",
    path: `/api/things/${index}`,
    text: "API path removed | without deprecation",
  }));
  const report = renderReport({ status: STATUS.breaking, findings, base: { ref: "master" } });

  assert.match(report, new RegExp(`\\*\\*${MAX_REPORT_ROWS + 5} breaking changes found`));
  assert.equal(report.split("\n").filter((line) => line.startsWith("| error |")).length, MAX_REPORT_ROWS);
  assert.match(report, new RegExp(`first ${MAX_REPORT_ROWS} of ${MAX_REPORT_ROWS + 5} changes`));
  assert.match(report, /removed \\\| without/);
});

function runCli(args, env = {}) {
  return spawnSync(process.execPath, [script, ...args], {
    encoding: "utf-8",
    env: { ...process.env, GITHUB_ACTIONS: "", ...env },
  });
}

test("the command stays advisory: breaking changes exit 0 and reach the summary file", { skip }, () => {
  withTempDir((dir) => {
    const revision = baseSpec();
    delete revision.paths["/api/gadgets"];
    const summary = path.join(dir, "summary.md");
    fs.writeFileSync(summary, "earlier step output\n", "utf-8");

    const result = runCli(
      [
        "--base-bundle",
        writeSpec(dir, "base.yml", baseSpec()),
        "--revision-bundle",
        writeSpec(dir, "revision.yml", revision),
        "--summary-file",
        summary,
      ],
      { GITHUB_ACTIONS: "true" },
    );

    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /\*\*1 breaking change found \(1 error\)\.\*\*/);
    assert.match(result.stdout, /^::warning title=OpenAPI compatibility report \(advisory\)::1 breaking change found/m);
    const written = fs.readFileSync(summary, "utf-8");
    assert.match(written, /^earlier step output\n## OpenAPI compatibility report \(advisory\)/);
    assert.match(written, /`GET \/api\/gadgets`/);
  });
});

test("the command rejects a call that names no baseline or both", () => {
  const none = runCli([]);
  assert.equal(none.status, 1);
  assert.match(none.stderr, /exactly one of --base-ref or --base-bundle/);

  const both = runCli(["--base-ref", "master", "--base-bundle", "base.yml"]);
  assert.equal(both.status, 1);

  const unknown = runCli(["--bogus"]);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown argument: --bogus/);
});

test("the command fails when the proposed bundle was never built", { skip }, () => {
  withTempDir((dir) => {
    const result = runCli([
      "--base-bundle",
      writeSpec(dir, "base.yml", baseSpec()),
      "--revision-bundle",
      path.join(dir, "missing.yml"),
    ]);

    assert.equal(result.status, 1);
    assert.match(result.stderr, /make bundle-openapi/);
    assert.equal(result.stdout, "");
  });
});

test("an oasdiff that cannot be fetched fails the command instead of blaming the baseline", { skip }, () => {
  withTempDir((dir) => {
    const emptyModuleCache = path.join(dir, "modcache");
    fs.mkdirSync(emptyModuleCache);

    const result = runCli(
      ["--base-bundle", writeSpec(dir, "base.yml", baseSpec()), "--revision-bundle", writeSpec(dir, "revision.yml", baseSpec())],
      { GOMODCACHE: emptyModuleCache, GOPROXY: "off", GOFLAGS: "-modcacherw" },
    );

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Could not install oasdiff v/);
    assert.equal(result.stdout, "");
  });
});

test("--help documents the options with sample invocations", () => {
  const result = runCli(["--help"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /--base-ref <revision>/);
  assert.match(result.stdout, /make openapi-compat-report BASE_REF=origin\/master/);
});

test("the pull request workflow runs the report against the base revision and never blocks on findings", () => {
  const workflow = yaml.load(
    fs.readFileSync(path.join(repoRoot, ".github", "workflows", "schema-audit.yml"), "utf-8"),
  );
  const job = workflow.jobs["openapi-compatibility"];
  assert.ok(job, "schema-audit.yml has no openapi-compatibility job");

  assert.equal(job.if, "github.event_name == 'pull_request'");
  assert.deepEqual(job.permissions, { contents: "read" });
  assert.equal(job.env.BASE_SHA, "${{ github.event.pull_request.base.sha }}");

  const runs = job.steps.map((step) => step.run).filter(Boolean);
  const fetchIndex = runs.findIndex((run) => /git fetch .*"\$BASE_SHA"/.test(run));
  const reportIndex = runs.findIndex((run) =>
    /make openapi-compat-report BASE_REF="\$BASE_SHA" SUMMARY_FILE="\$GITHUB_STEP_SUMMARY"/.test(run),
  );
  assert.ok(fetchIndex >= 0, "no step fetches the base revision");
  assert.ok(reportIndex > fetchIndex, "the report must run after the base revision is fetched");
  // A failed fetch must reach the report as an unavailable baseline rather
  // than end the job before any summary is written.
  assert.match(runs[fetchIndex], /\|\|/);
});
