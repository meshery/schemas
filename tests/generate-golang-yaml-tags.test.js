// Source: a Go client must be able to send an explicit empty map on a partial
// view update, and YAML encoding of the same struct must keep working.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { addYamlTags } = require("../build/generate-golang");

test("a json omitzero field is tagged omitempty for yaml", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schemas-yaml-tags-"));
  const goPath = path.join(dir, "view.go");
  try {
    // ViewUpdatePayload's filters field as oapi-codegen emits it.
    fs.writeFileSync(goPath, 'Filters ViewFilters `json:"filters,omitzero"`\n', "utf-8");
    addYamlTags(goPath);
    assert.equal(
      fs.readFileSync(goPath, "utf-8"),
      'Filters ViewFilters `json:"filters,omitzero" yaml:"filters,omitempty"`\n',
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
