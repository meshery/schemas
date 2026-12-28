const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "../build/apply-permissions-updates.js");

function run(source, updated, ...flags) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apply-permissions-"));
  const src = path.join(dir, "src");
  fs.mkdirSync(src);
  fs.writeFileSync(path.join(src, "a.ts"), source);
  fs.writeFileSync(path.join(dir, "diff.json"), JSON.stringify({ updated }));
  const result = spawnSync(
    process.execPath,
    [script, path.join(dir, "diff.json"), "--path", src, ...flags],
    { encoding: "utf-8" },
  );
  const output = fs.readFileSync(path.join(src, "a.ts"), "utf-8");
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: result.status, output };
}

const rename = (old_name, new_name) => ({ id: old_name, old_name, new_name });

test("renames whole identifiers only", () => {
  const { status, output } = run(
    "Keys.ViewDesign; Keys.ViewDesignPattern; Keys.CanViewDesign; 'ViewDesign'\n",
    [rename("ViewDesign", "ReadDesign")],
  );
  assert.equal(status, 0);
  assert.equal(
    output,
    "Keys.ReadDesign; Keys.ViewDesignPattern; Keys.CanViewDesign; 'ReadDesign'\n",
  );
});

test("preserves identifiers containing Unicode characters", () => {
  const { status, output } = run(
    "préViewDesign ViewDesign名 a\u0301ViewDesign ViewDesign\u200C ViewDesign\n",
    [rename("ViewDesign", "ReadDesign")],
  );
  assert.equal(status, 0);
  assert.equal(output, "préViewDesign ViewDesign名 a\u0301ViewDesign ViewDesign\u200C ReadDesign\n");
});

test("does not rename a name twice when renames chain", () => {
  const { output } = run("First Second\n", [
    rename("First", "Second"),
    rename("Second", "Third"),
  ]);
  assert.equal(output, "Second Third\n");
});

test("--dry leaves files alone", () => {
  const { status, output } = run("ViewDesign\n", [rename("ViewDesign", "ReadDesign")], "--dry");
  assert.equal(status, 0);
  assert.equal(output, "ViewDesign\n");
});

test("reports discovery errors while updating discovered files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apply-permissions-"));
  try {
    const src = path.join(dir, "src");
    const bin = path.join(dir, "bin");
    fs.mkdirSync(src);
    fs.mkdirSync(bin);
    const file = path.join(src, "a.ts");
    fs.writeFileSync(file, "ViewDesign\n");
    fs.writeFileSync(path.join(dir, "diff.json"), JSON.stringify({ updated: [rename("ViewDesign", "ReadDesign")] }));
    fs.writeFileSync(path.join(bin, "rg"), '#!/bin/sh\nprintf "%s\\n" "$3"/a.ts\nprintf "search failed\\n" >&2\nexit 2\n', { mode: 0o755 });
    const result = spawnSync(process.execPath, [script, path.join(dir, "diff.json"), "--path", src], {
      encoding: "utf-8", env: { ...process.env, PATH: bin },
    });
    assert.notEqual(result.status, 0);
    assert.equal(fs.readFileSync(file, "utf-8"), "ReadDesign\n");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
