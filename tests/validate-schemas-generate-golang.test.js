const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const config = require("../build/lib/config");
const { commandExists } = require("../build/lib/exec");
const { addSchemaExtraTags, buildImportMappings, loadYamlFile } = require("../build/generate-golang");

const projectRoot = config.getProjectRoot();
const skip = commandExists("oapi-codegen") ? false : "oapi-codegen is not installed";

function getSchemaPackage(version, dirName) {
  const pkg = config
    .getSchemaPackages()
    .find((candidate) => candidate.version === version && candidate.dirName === dirName);
  assert.ok(pkg, `expected schema package ${version}/${dirName} to exist`);
  return pkg;
}

test("v1beta1 component capability refs map to the v1beta1 capability Go package", () => {
  const currentPkg = getSchemaPackage("v1beta1", "component");
  const entryPath = path.join(
    projectRoot,
    "schemas/constructs/v1beta1/component/component.yaml",
  );

  const importMappings = buildImportMappings(currentPkg, entryPath);

  assert.equal(
    importMappings["../capability/api.yml"],
    "github.com/meshery/schemas/models/v1beta1/capability",
  );
});

test("v1beta1 component schema imports capability from v1beta1", () => {
  const document = loadYamlFile(
    path.join(projectRoot, "schemas/constructs/v1beta1/component/component.yaml"),
  );

  assert.equal(
    document.properties.capabilities.items["x-go-type-import"].path,
    "github.com/meshery/schemas/models/v1beta1/capability",
  );
  assert.equal(
    document.properties.capabilities.items["x-go-type"],
    "capabilityv1beta1.Capability",
  );
});

test("v1beta1 design relationships import the v1beta2 relationship package", () => {
  const document = loadYamlFile(
    path.join(projectRoot, "schemas/constructs/v1beta1/design/design.yaml"),
  );

  assert.equal(
    document.properties.relationships["x-go-type-import"].path,
    "github.com/meshery/schemas/models/v1beta2/relationship",
  );
});

test("v1beta2 relationship schema keeps metadata mapped to the legacy metadata column", () => {
  const document = loadYamlFile(
    path.join(projectRoot, "schemas/constructs/v1beta2/relationship/relationship.yaml"),
  );

  assert.equal(
    document.properties.metadata["x-oapi-codegen-extra-tags"].gorm,
    "column:metadata;type:bytes;serializer:json",
  );
});

test("v1beta2 relationship schema imports capabilities from v1beta1", () => {
  const document = loadYamlFile(
    path.join(projectRoot, "schemas/constructs/v1beta2/relationship/relationship.yaml"),
  );

  assert.equal(
    document.properties.capabilities.items["x-go-type-import"].path,
    "github.com/meshery/schemas/models/v1beta1/capability",
  );
  assert.equal(
    document.properties.capabilities.items["x-go-type"],
    "capabilityv1beta1.Capability",
  );
});

test("v1beta2 component schema imports capabilities from v1beta1", () => {
  const document = loadYamlFile(
    path.join(projectRoot, "schemas/constructs/v1beta2/component/component.yaml"),
  );

  assert.equal(
    document.properties.capabilities.items["x-go-type-import"].path,
    "github.com/meshery/schemas/models/v1beta1/capability",
  );
  assert.equal(
    document.properties.capabilities.items["x-go-type"],
    "capabilityv1beta1.Capability",
  );
});

// Rule 27 (propExtraTags in validation/rules_codegen.go) follows this behavior.
test("a json name on the referenced schema is kept over the tags next to the $ref", { skip }, () => {
  const spec = `openapi: 3.0.0
info:
  title: Sample
  version: v1
paths: {}
components:
  schemas:
    OwnerId:
      type: string
      x-oapi-codegen-extra-tags:
        json: owner_id
    OrgId:
      type: string
    Sample:
      type: object
      properties:
        ownerId:
          $ref: "#/components/schemas/OwnerId"
          x-oapi-codegen-extra-tags:
            json: ownerId
        orgId:
          $ref: "#/components/schemas/OrgId"
          x-oapi-codegen-extra-tags:
            json: org_id
`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schemas-golang-"));
  try {
    const specPath = path.join(dir, "api.yml");
    const outputPath = path.join(dir, "sample.go");
    fs.writeFileSync(specPath, spec, "utf-8");
    const configPath = path.join(projectRoot, config.paths.openapiConfig);
    execFileSync("oapi-codegen", [
      "--config", configPath, "--package", "sample", "-generate", "types", "-o", outputPath, specPath,
    ]);
    addSchemaExtraTags(outputPath, specPath);

    const generated = fs.readFileSync(outputPath, "utf-8");
    assert.match(generated, /^\s*OwnerId\s.*json:"owner_id"/m);
    assert.match(generated, /^\s*OrgId\s.*json:"org_id"/m);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
