// Guards the release bump jobs: the v1.3.180 publish run's bump-meshkit and
// bump-meshery failed with "github.com/meshery/schemas@v1.3.180 requires
// go >= 1.27.1 (running go 1.26.4)" because schemas' go line passed theirs.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const {
  parseGoMod,
  compareGoVersions,
  dependentModules,
  findTooNew,
} = require("../build/check-dependents-go-version");

const workflow = yaml.load(
  fs.readFileSync(path.join(__dirname, "..", ".github", "workflows", "notify-dependents.yml"), "utf-8"),
);

// The head of meshery/meshkit's go.mod when the v1.3.180 bump failed.
const meshkitGoMod = `module github.com/meshery/meshkit

go 1.26.4

replace (
	github.com/Sirupsen/logrus => github.com/sirupsen/logrus v1.9.3
)
`;

test("reads the go.mod each bump job sets up Go from", () => {
  // bump-meshery also bumps server/policies/wasm, on the Go of meshery's root
  // go.mod, so a nested go line that lags root must not be compared.
  assert.deepEqual(dependentModules(workflow), [
    { job: "bump-meshery", repository: "meshery/meshery", path: "go.mod" },
    { job: "bump-meshkit", repository: "meshery/meshkit", path: "go.mod" },
  ]);
});

test("follows a bump job's setup-go go-version-file", () => {
  const moved = structuredClone(workflow);
  const setupGo = moved.jobs["bump-meshery"].steps.find((s) => s.uses.startsWith("actions/setup-go@"));
  setupGo.with["go-version-file"] = "server/policies/wasm/go.mod";
  assert.deepEqual(dependentModules(moved)[0], {
    job: "bump-meshery",
    repository: "meshery/meshery",
    path: "server/policies/wasm/go.mod",
  });
});

test("a go line newer than a dependent's Go is reported, as in the v1.3.180 failure", () => {
  const meshkit = { job: "bump-meshkit", repository: "meshery/meshkit", path: "go.mod", goMod: parseGoMod(meshkitGoMod) };
  assert.deepEqual(findTooNew("1.27.1", [meshkit]), [
    "bump-meshkit: meshery/meshkit/go.mod runs Go 1.26.4, older than schemas' go 1.27.1",
  ]);
  assert.deepEqual(findTooNew("1.26.4", [meshkit]), []);
});

test("a dependent's toolchain line is the Go its bump job runs", () => {
  const goMod = parseGoMod(`${meshkitGoMod}\ntoolchain go1.27.1\n`);
  assert.deepEqual(goMod, { go: "1.26.4", toolchain: "1.27.1" });
  const meshkit = { job: "bump-meshkit", repository: "meshery/meshkit", path: "go.mod", goMod };
  assert.deepEqual(findTooNew("1.27.1", [meshkit]), []);
});

test("a go or toolchain directive ending in a comment still reads", () => {
  // The go command accepts "go 1.26.4 // comment"; reading it as no go line
  // would fail the check for a dependent that writes one.
  assert.deepEqual(parseGoMod("module m\n\ngo 1.26.4 // oldest supported Go\n\ntoolchain go1.27.1 // builds with\n"), {
    go: "1.26.4",
    toolchain: "1.27.1",
  });
});

test("Go versions order as the go command orders them", () => {
  const ordered = ["1.26", "1.26rc1", "1.26rc2", "1.26.0", "1.26.4", "1.27", "1.27.1"];
  for (let i = 1; i < ordered.length; i++) {
    assert.ok(compareGoVersions(ordered[i - 1], ordered[i]) < 0, `${ordered[i - 1]} < ${ordered[i]}`);
  }
  assert.equal(compareGoVersions("1.26.4", "1.26.4"), 0);
  assert.throws(() => compareGoVersions("go1.26.4", "1.26.4"), /not a Go version/);
});
