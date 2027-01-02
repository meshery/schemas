const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { parseArgs } = require("../build/lib/permission-args");

const defaults = { source: "default.csv", output: "default.out" };

test("reads every option and a positional source", () => {
  assert.deepEqual(parseArgs([], defaults), { ...defaults, gid: null, help: false });
  assert.deepEqual(parseArgs(["-s", "a.csv", "--output", "./-dir/out", "--gid", "5", "-h"], defaults), {
    source: "a.csv",
    output: "./-dir/out",
    gid: "5",
    help: true,
  });
  assert.equal(parseArgs(["a.csv", "-o", "out"], defaults).source, "a.csv");
});

test("rejects unknown, extra and incomplete arguments", () => {
  for (const args of [
    ["--dry-run"],
    ["--gdi", "5"],
    ["--output=out"],
    ["a.csv", "b.csv"],
    ["a.csv", "--source", "b.csv"],
    ["--output"],
    ["--output", "--dry-run"],
    ["--gid", "-h"],
    ["--gid", "-x"],
    ["--source", "-x"],
    ["-s", "-x"],
    ["--output", "-x"],
    ["-o", "-x"],
  ]) {
    assert.throws(() => parseArgs(args, defaults), Error, args.join(" "));
  }
});

for (const script of ["generate-permissions-ts.js", "generate-permission-golang.js"]) {
  test(`${script} stops on a bad argument before generating`, () => {
    const result = spawnSync(process.execPath, [path.join(__dirname, "../build", script), "--dry-run"], {
      encoding: "utf-8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Unknown argument: --dry-run\nUsage: /);
    assert.doesNotMatch(result.stdout, /Generat/);
  });
}
