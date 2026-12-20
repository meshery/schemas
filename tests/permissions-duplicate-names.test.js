const test = require("node:test");
const assert = require("node:assert/strict");

const { parsePermissions } = require("../build/lib/permissions");

// Minimal permissions CSV: two header rows, then rows with the category in
// column 0, function in column 2 and key UUID in column 29.
function csvOf(rows) {
  const line = ([category, func, uuid]) => {
    const fields = new Array(30).fill("");
    fields[0] = category;
    fields[2] = func;
    fields[29] = uuid;
    return fields.join(",");
  };
  return ["header", "header", ...rows.map(line)].join("\n");
}

const UUID_A = "11111111-1111-4111-8111-111111111111";
const UUID_B = "22222222-2222-4222-8222-222222222222";

test("a new constant name with different UUIDs fails generation and names the collision", () => {
  const csv = csvOf([
    ["Widget Management", "Do Thing", UUID_A],
    ["Widget Management", "Do Thing", UUID_B],
  ]);
  assert.throws(
    () => parsePermissions(csv, { partialSource: true }),
    (err) =>
      /Duplicate permission constant name/.test(err.message) &&
      err.message.includes(`WidgetManagementDoThing -> row 3: ${UUID_A}, row 4: ${UUID_B}`),
  );
});

test("an allowlisted constant name with different UUIDs keeps the first row", () => {
  const csv = csvOf([
    ["Catalog Management", "Deploy Design", UUID_A],
    ["Catalog Management", "Deploy Design", UUID_B],
  ]);
  const permissions = parsePermissions(csv, { partialSource: true });
  assert.deepEqual(
    permissions.map((p) => [p.name, p.uuid]),
    [["CatalogManagementDeployDesign", UUID_A]],
  );
});

test("an allowlisted name that no longer collides fails as stale", () => {
  const csv = csvOf([["Catalog Management", "Deploy Design", UUID_B]]);
  assert.throws(() => parsePermissions(csv, { partialSource: true }), /KNOWN_DUPLICATE_NAMES is shrink-only[\s\S]*CatalogManagementDeployDesign/);
});

test("identical duplicate rows (same UUID) are still deduplicated without failing", () => {
  const csv = csvOf([
    ["Widget Management", "Do Thing", UUID_A],
    ["Widget Management", "Do Thing", UUID_A],
  ]);
  const permissions = parsePermissions(csv, { partialSource: true });
  assert.deepEqual(
    permissions.map((p) => [p.name, p.uuid]),
    [["WidgetManagementDoThing", UUID_A]],
  );
});

test("an allowlisted name missing from the full source sheet fails as stale", () => {
  const csv = csvOf([["Widget Management", "Do Thing", UUID_A]]);
  assert.throws(
    () => parsePermissions(csv),
    /KNOWN_DUPLICATE_NAMES is shrink-only[\s\S]*CatalogManagementDeployDesign/,
  );
});

test("a fixture marked partialSource does not report absent allowlisted names", () => {
  const csv = csvOf([["Widget Management", "Do Thing", UUID_A]]);
  assert.doesNotThrow(() => parsePermissions(csv, { partialSource: true }));
});
