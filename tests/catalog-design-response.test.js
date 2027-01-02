const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const Ajv = require("ajv");
const yaml = require("js-yaml");

test("bundled catalog designs retain permission and enum constraints", () => {
  const bundle = yaml.load(fs.readFileSync(
    path.join(__dirname, "../_openapi_build/cloud_openapi.yml"), "utf8",
  ));
  const ajv = new Ajv({ strict: false, validateFormats: false });
  const responseSchema = (route) =>
    bundle.paths[route].get.responses["200"].content["application/json"].schema;
  const catalogSchema = responseSchema("/api/catalog/content/{type}");
  assert.deepEqual(
    Object.keys(catalogSchema.properties.patterns.items.properties.user.properties).sort(),
    ["avatarUrl", "firstName", "id", "lastName"],
  );
  const validateCatalog = ajv.compile(catalogSchema);
  const validateDesign = ajv.compile(responseSchema("/api/content/patterns/{designId}"));
  const id = "593286c0-0228-44a1-87f4-a74c84482c65";
  const publicAuthor = {
    id, firstName: "Ada", lastName: "Lovelace", avatarUrl: "https://example.com/avatar.png",
  };
  const catalogPattern = { organizationId: id, user: publicAuthor, designType: null };
  assert.equal(validateCatalog({ patterns: [catalogPattern] }), true, JSON.stringify(validateCatalog.errors));
  for (const [field, value] of [["email", "ada@example.com"], ["userId", "legacy-id"], ["provider", "local"], ["preferences", {}], ["internal", true]]) {
    assert.equal(validateCatalog({
      patterns: [{ ...catalogPattern, user: { ...publicAuthor, [field]: value } }],
    }), false, "catalog rejects author " + field);
  }

  const timestamp = "2026-01-02T03:04:05Z";
  const user = {
    ...publicAuthor, userId: "legacy-id", provider: "local", email: "ada@example.com",
    status: "active", createdAt: timestamp, updatedAt: timestamp,
    lastLoginTime: timestamp, deletedAt: timestamp,
  };
  const design = { organizationId: id, user };
  assert.equal(validateDesign(design), true, JSON.stringify(validateDesign.errors));
  for (const field of ["email", "userId"]) {
    const incompleteUser = { ...user };
    delete incompleteUser[field];
    assert.equal(validateDesign({ ...design, user: incompleteUser }), false);
    assert.ok(validateDesign.errors.some(({ keyword, params }) =>
      keyword === "required" && params.missingProperty === field
    ));
  }
  for (const [field, valid, invalid] of [
    ["canEdit", [false, true], ["false"]],
    ["canShare", [false, true], ["true"]],
    ["visibility", ["private", "public", "published"], ["draft"]],
    ["designType", ["Design", "Helm Chart", "Docker Compose", "Kubernetes Manifest"], [42, "unknown"]],
  ]) {
    const validate = (value) => validateCatalog({ patterns: [{ ...catalogPattern, [field]: value }] });
    for (const value of valid) assert.equal(validate(value), true, field + " accepts " + value);
    for (const value of invalid) assert.equal(validate(value), false, field + " rejects " + value);
  }
});
