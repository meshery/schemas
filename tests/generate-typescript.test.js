const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");

const config = require("../build/lib/config");
const { renderTypescriptTypes } = require("../build/generate-typescript");

// A property with a `default` that its object does not list as `required` may be
// left out of a write: the server applies the default. openapi-typescript's
// defaultNonNullable emits such a property non-optional, which is right for a
// response and wrong for a request, so a strict TypeScript client could not
// send a v1beta3 SchedulePayload without enabled, maxRetries and
// retryDelayMinutes (TS2739). These tests render the real constructs through
// build/generate-typescript.js and read the generated declarations.

function findPackage(version, name) {
  const pkg = config.getSchemaPackages().find((p) => p.version === version && p.name === name);
  assert.ok(pkg, `construct ${version}/${name} not found`);
  return pkg;
}

function memberOf(typeLiteral, name) {
  return typeLiteral.members.find((m) => ts.isPropertySignature(m) && m.name.getText() === name);
}

// Returns, for each top-level property of components.schemas[component], whether
// the generated declaration marks it optional.
function optionality(source, component, nested = []) {
  const file = ts.createSourceFile("generated.ts", source, ts.ScriptTarget.Latest, true);
  const components = file.statements.find((s) => ts.isInterfaceDeclaration(s) && s.name.text === "components");
  assert.ok(components, "no components interface in the generated source");
  const schemas = memberOf(components, "schemas");
  let node = memberOf(schemas.type, component);
  assert.ok(node, `no components.schemas.${component} in the generated source`);
  for (const step of nested) {
    let type = node.type;
    if (ts.isArrayTypeNode(type)) type = type.elementType;
    node = memberOf(type, step);
    assert.ok(node, `no ${step} under ${component}`);
  }
  let type = node.type;
  if (ts.isArrayTypeNode(type)) type = type.elementType;
  return new Map(
    type.members.filter(ts.isPropertySignature).map((m) => [m.name.getText(), Boolean(m.questionToken)]),
  );
}

test("v1beta3 SchedulePayload leaves its defaulted fields optional and keeps name and action required", async () => {
  const { source } = await renderTypescriptTypes(findPackage("v1beta3", "schedule"));
  const payload = optionality(source, "SchedulePayload");

  // Each has a default in api.yml and is not in SchedulePayload.required.
  for (const field of ["enabled", "maxRetries", "retryDelayMinutes", "recurrence", "timezone"]) {
    assert.equal(payload.get(field), true, `SchedulePayload.${field} should be optional`);
  }
  // SchedulePayload.required is [name, action].
  assert.equal(payload.get("name"), false);
  assert.equal(payload.get("action"), false);
});

test("the v1beta3 Schedule response keeps openapi-typescript's reading of a default", async () => {
  const { source } = await renderTypescriptTypes(findPackage("v1beta3", "schedule"));
  const schedule = optionality(source, "Schedule");

  // schedule.yaml defaults both and lists neither as required; a response
  // carries the server's default, so both stay non-optional.
  assert.equal(schedule.get("retryDelayMinutes"), false);
  assert.equal(schedule.get("recurrence"), false);
});

test("a schema shared by a request and a response changes only where a write uses it", async () => {
  const { source } = await renderTypescriptTypes(findPackage("v1beta3", "tenant_email_template"));

  // TenantEmailTemplateVariable.required defaults to false and is not required.
  // TenantEmailTemplatePayload carries it in a write; the TenantEmailTemplate
  // response carries the same schema inlined.
  assert.equal(optionality(source, "TenantEmailTemplateVariable").get("required"), true);
  assert.equal(optionality(source, "TenantEmailTemplatePayload", ["variables"]).get("required"), true);
  assert.equal(optionality(source, "TenantEmailTemplate", ["variables"]).get("required"), false);
});
