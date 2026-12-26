const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const ts = require("typescript");

const config = require("../build/lib/config");
const { renderTypescriptTypes } = require("../build/generate-typescript");
const { markRequestDefaults, optionalRequestDefault } = require("../build/lib/request-defaults");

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
  // An `allOf` renders as an intersection of type literals.
  const literals = ts.isIntersectionTypeNode(type) ? type.types : [type];
  return new Map(
    literals
      .flatMap((literal) => literal.members.filter(ts.isPropertySignature))
      .map((m) => [m.name.getText(), Boolean(m.questionToken)]),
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

test("a field required above an inline allOf member stays required inside it", async () => {
  // openapi-typescript adds the enclosing `required` to each inline `allOf`
  // member, so `enabled` below renders required even though its own member
  // lists no `required`. No construct uses this shape yet; the spec is built
  // here so a future one cannot lose a required field to the request hook.
  const payload = {
    required: ["name", "enabled"],
    allOf: [
      { type: "object", properties: { name: { type: "string" } } },
      {
        type: "object",
        properties: {
          enabled: { type: "boolean", default: true },
          maxRetries: { type: "integer", default: 3 },
        },
      },
    ],
  };
  const spec = {
    openapi: "3.0.3",
    info: { title: "allOf required", version: "v1" },
    paths: {
      "/api/widgets": {
        post: {
          operationId: "createWidget",
          requestBody: { content: { "application/json": { schema: payload } } },
          responses: { 201: { description: "created" } },
        },
      },
    },
    components: { schemas: { WidgetPayload: payload } },
  };

  const { default: openapiTS, astToString } = await import("openapi-typescript");
  const { spec: marked } = markRequestDefaults(spec);
  const source = astToString(await openapiTS(marked, {
    cwd: pathToFileURL(process.cwd() + "/"),
    transformProperty: optionalRequestDefault,
  }));
  const widget = optionality(source, "WidgetPayload");

  assert.equal(widget.get("enabled"), false, "enabled is in the enclosing required list");
  assert.equal(widget.get("name"), false);
  assert.equal(widget.get("maxRetries"), true, "maxRetries has a default and is required nowhere");
});

test("construct types render from a working directory with literal percent signs", async () => {
  const original = process.cwd();
  const dir = fs.mkdtempSync(path.join(__dirname, "types $HOME %OS%-"));
  try {
    process.chdir(dir);
    const { source } = await renderTypescriptTypes(findPackage("v1beta3", "tenant_email_template"));
    assert.equal(optionality(source, "TenantEmailTemplateVariable").get("required"), true);
  } finally {
    process.chdir(original);
    fs.rmdirSync(dir);
  }
});
