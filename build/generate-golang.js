#!/usr/bin/env node
/**
 * generate-golang.js - Go Code Generation Script
 *
 * DESCRIPTION:
 *   Generates Go structs from source OpenAPI specifications using oapi-codegen.
 *   For each package, the script builds a temporary oapi-codegen configuration
 *   with import mappings derived from reachable external $ref targets so shared
 *   types can be reused across generated Go packages.
 *
 *   Schemas are discovered dynamically by walking the schemas/constructs directory
 *   and looking for directories containing an api.yml file (the index file for each construct).
 *
 * WHAT IT DOES:
 *   1. Discovers all schema packages from schemas/constructs/
 *   2. Generates Go structs with JSON and YAML struct tags using oapi-codegen
 *   3. Outputs Go files to models/<version>/<package>/
 *
 * USAGE:
 *   node build/generate-golang.js
 *
 * DEPENDENCIES:
 *   - oapi-codegen (Go tool)
 *
 * OUTPUT:
 *   - models/<version>/<package>/<package>.go
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execSync } = require("child_process");
const yaml = require("js-yaml");
const logger = require("./lib/logger");
const config = require("./lib/config");
const paths = require("./lib/paths");
const { commandExists } = require("./lib/exec");
const { writeGeneratedHelperFile } = require("./lib/generated-go-helpers");
const generatedOutputs = require("./lib/generated-outputs");
const { formatGoFile, requireGofmt } = require("./lib/gofmt");

let oapiCodegenBinary = "oapi-codegen";

function getDefaultOapiCodegenPath() {
  try {
    const gopath = execSync("go env GOPATH", { encoding: "utf-8" }).trim();
    if (!gopath) {
      return null;
    }
    const candidate = path.join(gopath, "bin", "oapi-codegen");
    return fs.existsSync(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

function resolveOapiCodegenBinary() {
  if (commandExists("oapi-codegen")) {
    return "oapi-codegen";
  }

  const fallback = getDefaultOapiCodegenPath();
  if (fallback) {
    console.log(`Using fallback oapi-codegen binary at: ${fallback}`);
    return fallback;
  }

  return null;
}

/**
 * Add YAML struct tags alongside JSON ones in generated Go file
 * @param {string} filePath - Path to Go file
 */
/**
 * Remove self-referential type aliases like "type NullTime = NullTime".
 * These occur when x-go-type references a type defined manually in the
 * same package (e.g., core.NullTime in models/core/).
 */

const GENERATE_SERVER =
  process.env.GENERATE_SERVER === "true";


function removeSelfReferentialAliases(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  const selfRefPattern = /^type (\w+) = \1\s*$/gm;
  const cleaned = content.replace(selfRefPattern, "// type $1 — defined in manual helper file");
  if (cleaned !== content) {
    fs.writeFileSync(filePath, cleaned);
  }
}

/**
 * Ensure required Go imports are present. When oapi-codegen inlines
 * x-go-type values like uuid.UUID, it may omit the package import
 * in the consuming file.
 */
function ensureRequiredImports(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  const needs = [];
  if (/\buuid\.UUID\b/.test(content) && !content.includes('"github.com/gofrs/uuid"')) {
    needs.push('\t"github.com/gofrs/uuid"');
  }
  if (needs.length === 0) return;
  // Insert into the import block that follows the package declaration.
  // Match the first "import (" ... ")" block only, not arbitrary ")".
  const importBlockRe = /(import\s*\([\s\S]*?)(\n\))/;
  content = content.replace(importBlockRe, `$1\n${needs.join("\n")}$2`);
  fs.writeFileSync(filePath, content);
}

/**
 * Normalize google-typed `openapi_types.UUID` to the ecosystem-standard
 * gofrs `uuid.UUID`.
 *
 * oapi-codegen emits `openapi_types.UUID` (an alias of github.com/google/uuid)
 * for any `format: uuid` field that lacks an explicit x-go-type override. That
 * type is incompatible with gobuffalo/pop: pop type-asserts UUID primary keys
 * to github.com/gofrs/uuid.UUID and panics on a google-typed value on every
 * Create/Update. All generated UUID fields therefore MUST be gofrs. This runs
 * before ensureRequiredImports(), which then injects the gofrs import because
 * the file now contains `uuid.UUID`.
 *
 * Both the value (`openapi_types.UUID`) and pointer (`*openapi_types.UUID`)
 * forms are rewritten; the leading `*` sits outside the match and is preserved.
 * The openapi_types import is dropped only when no other openapi_types.* symbol
 * (e.g. Email, Date) remains, otherwise an unused-import compile error results.
 */
function normalizeUuidType(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes("openapi_types.UUID")) {
    return;
  }
  content = content.replace(/\bopenapi_types\.UUID\b/g, "uuid.UUID");
  if (!/\bopenapi_types\./.test(content)) {
    content = content.replace(
      /^[ \t]*openapi_types "github\.com\/oapi-codegen\/runtime\/types"\r?\n/m,
      "",
    );
  }
  fs.writeFileSync(filePath, content, "utf-8");
}

function fixMalformedPointerTypeExpressions(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  const fixed = content.replace(/\*\.(externalRef\d+(?:\.[A-Za-z_][A-Za-z0-9_]*)+)/g, "*$1");
  if (fixed !== content) {
    fs.writeFileSync(filePath, fixed, "utf-8");
  }
}

function addYamlTags(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");

  // Add yaml struct tags matching the json tags
  // Pattern: json:"fieldName" -> json:"fieldName" yaml:"fieldName"
  // omitzero is a JSON-only option: yaml.v2 and yaml.v3 panic on a struct tag
  // flag they do not know.
  content = content.replace(
    /json:"([^"]*)"(\s+yaml:"[^"]*")?/g,
    (_, tag) => `json:"${tag}" yaml:"${tag.replace(/,omitzero\b/, ",omitempty")}"`,
  );

  fs.writeFileSync(filePath, content, "utf-8");
}

const ADDITIONAL_PROPS_IMPORT =
  'additionalprops "github.com/meshery/schemas/models/internal/additionalprops"';

/**
 * Make each generated additionalProperties map round-trip through YAML as it
 * does through JSON.
 *
 * oapi-codegen holds a schema's additionalProperties in an
 * `AdditionalProperties map[string]T` field tagged `json:"-"`, which only its
 * generated UnmarshalJSON and MarshalJSON fill and write. yaml.v3 calls neither,
 * so the `yaml:"-"` that addYamlTags mirrors from the json tag made every YAML
 * decode drop the undeclared keys - and meshkit's encoding.Unmarshal decodes
 * every YAML design with yaml.v3. This:
 *
 * 1. Tags the map `yaml:",inline"`: yaml.v3 (and yaml.v2) decode each key no
 *    struct field claims into an inline map and write it back on encode. A
 *    struct may have one inline map; a generated struct has at most one
 *    AdditionalProperties field.
 * 2. Adds a MarshalYAML to the struct. yaml.v3 and yaml.v2 panic when an
 *    inline map holds a key a struct field also has, while MarshalJSON lets the
 *    map's value replace the field's; consumers do put declared keys in the
 *    map, so the method encodes through models/internal/additionalprops, which
 *    applies the MarshalJSON rule and returns only plain values, since every
 *    YAML library calls the same method. It has a value receiver, as
 *    MarshalJSON does, so a struct-valued field uses it too.
 *
 * @param {string} filePath - Generated Go file, after addYamlTags
 */
function addAdditionalPropertiesYaml(filePath) {
  const original = fs.readFileSync(filePath, "utf-8");
  const structs = findAdditionalPropertiesStructs(original);
  if (structs.length === 0) {
    return;
  }

  let content = original.replace(
    /^(\s*AdditionalProperties\s+map\[string\][^\s`]+\s+`json:"-") yaml:"-"`/gm,
    '$1 yaml:",inline"`',
  );
  const inlined = (content.match(/^\s*AdditionalProperties\s+map\[string\][^\s`]+\s+`json:"-" yaml:",inline"`/gm) || []).length;
  if (inlined !== structs.length) {
    throw new Error(
      `${filePath}: tagged ${inlined} of ${structs.length} AdditionalProperties fields yaml:",inline"; ` +
        'each must be generated as json:"-" for its MarshalYAML to be correct',
    );
  }

  const importBlock = /(\nimport\s*\([\s\S]*?)(\n\))/;
  if (!importBlock.test(content)) {
    throw new Error(`${filePath}: no import block to add ${ADDITIONAL_PROPS_IMPORT} to`);
  }
  content = content.replace(importBlock, `$1\n\t${ADDITIONAL_PROPS_IMPORT}$2`);

  const methods = structs.map(
    (name) => `
// MarshalYAML encodes AdditionalProperties as MarshalJSON does.
func (a ${name}) MarshalYAML() (interface{}, error) {
	type yamlFields ${name}
	return additionalprops.MarshalYAML(yamlFields(a))
}
`,
  );
  content = `${content.replace(/\s*$/, "\n")}${methods.join("")}`;
  fs.writeFileSync(filePath, content, "utf-8");
}

/**
 * Names of the top-level structs in a generated Go file that declare an
 * AdditionalProperties field, in file order.
 * @param {string} content - Go source
 * @returns {string[]}
 */
function findAdditionalPropertiesStructs(content) {
  const names = [];
  let current = null;
  let depth = 0;
  for (const line of content.split(/\r?\n/)) {
    const start = line.match(/^type\s+(\w+)\s+struct\s*\{\s*$/);
    if (start) {
      current = start[1];
      depth = 1;
      continue;
    }
    if (!current) {
      continue;
    }
    if (depth === 1 && /^\s*AdditionalProperties\s+map\[string\]/.test(line)) {
      names.push(current);
    }
    depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    if (depth <= 0) {
      current = null;
      depth = 0;
    }
  }
  return names;
}

function sanitizeGoIdentifier(value) {
  const sanitized = value.replace(/[^A-Za-z0-9_]/g, "");
  if (!sanitized) {
    return "ref";
  }

  if (/^[0-9]/.test(sanitized)) {
    return `ref${sanitized}`;
  }

  return sanitized;
}

function exportGoIdentifier(value) {
  const sanitized = sanitizeGoIdentifier(value);
  return sanitized.charAt(0).toUpperCase() + sanitized.slice(1);
}

function buildReadableImportAlias(importPath, usedAliases) {
  const match = importPath.match(/\/models\/(v[^/]+)\/([^/]+)$/);
  let candidate;

  if (match) {
    const [, version, packageName] = match;
    candidate = `${sanitizeGoIdentifier(packageName)}${sanitizeGoIdentifier(version)}`;
  } else {
    const baseName = importPath.split("/").pop() || "ref";
    candidate = sanitizeGoIdentifier(baseName);
  }

  let alias = candidate;
  let suffix = 2;
  while (usedAliases.has(alias)) {
    alias = `${candidate}${suffix}`;
    suffix += 1;
  }

  usedAliases.add(alias);
  return alias;
}

function rewriteGoTypeAlias(goType, importInfo) {
  if (typeof goType !== "string" || goType.length === 0) {
    return null;
  }

  if (!importInfo?.path || typeof importInfo?.name !== "string" || importInfo.name.length === 0) {
    return goType;
  }

  return goType.replace(
    /([A-Za-z_][A-Za-z0-9_]*)\.(\w+(?:\.\w+)*)/,
    `${importInfo.name}.$2`,
  );
}

function parseOptionalPointerOverride(value) {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return null;
}

function applyGoTypeOverride(currentFieldType, desiredGoType, optionalPointerOverride) {
  if (typeof desiredGoType !== "string" || desiredGoType.length === 0) {
    return currentFieldType;
  }

  if (desiredGoType.startsWith("*")) {
    return desiredGoType;
  }

  if (optionalPointerOverride === true) {
    return desiredGoType;
  }

  if (optionalPointerOverride === false || currentFieldType.startsWith("*")) {
    return `*${desiredGoType}`;
  }

  return desiredGoType;
}

function chooseImportAlias(importPath, preferredAliases, usedAliases) {
  const preferredAlias = preferredAliases.get(importPath);
  if (preferredAlias && !usedAliases.has(preferredAlias)) {
    usedAliases.add(preferredAlias);
    return preferredAlias;
  }

  return buildReadableImportAlias(importPath, usedAliases);
}

function rewriteExternalRefAliases(filePath, inputPath) {
  let content = fs.readFileSync(filePath, "utf-8");
  const importBlockMatch = content.match(/import \(([^]*?)\n\)/m);
  if (!importBlockMatch) {
    return;
  }

  function parseImportEntries(block) {
    return block
      .split("\n")
      .map((line) => {
        const trimmedLine = line.trim();
        if (!trimmedLine) {
          return null;
        }

        const importMatch = trimmedLine.match(/^(?:(\w+)\s+)?"([^"]+)"$/);
        if (!importMatch) {
          return null;
        }

        const [, explicitAlias, importPath] = importMatch;
        return {
          explicitAlias,
          importPath,
          resolvedAlias: explicitAlias || sanitizeGoIdentifier(path.basename(importPath)),
        };
      })
      .filter(Boolean);
  }

  const usedAliases = new Set();
  const aliasMappings = [];
  const aliasByImportPath = new Map();
  const preferredAliases = collectPreferredImportAliases(inputPath);
  const originalImportBlock = importBlockMatch[1];
  const originalImportEntries = parseImportEntries(originalImportBlock);

  for (const { explicitAlias, importPath } of originalImportEntries) {
    const reservedAlias = explicitAlias || sanitizeGoIdentifier(path.basename(importPath));
    if (reservedAlias && !/^externalRef\d+$/.test(reservedAlias)) {
      usedAliases.add(reservedAlias);
      aliasByImportPath.set(importPath, reservedAlias);
    }
  }

  const importBlock = importBlockMatch[1].replace(
    /^(\s*)(externalRef\d+)\s+"([^"]+)"$/gm,
    (_, indent, alias, importPath) => {
      const readableAlias =
        aliasByImportPath.get(importPath) ||
        chooseImportAlias(importPath, preferredAliases, usedAliases);
      aliasByImportPath.set(importPath, readableAlias);
      aliasMappings.push({ alias, readableAlias });
      return `${indent}${readableAlias} "${importPath}"`;
    },
  );

  if (aliasMappings.length === 0) {
    return;
  }

  const seenImportPaths = new Set();
  const normalizedImportBlock = importBlock
    .split("\n")
    .filter((line) => {
      const importPathMatch = line.match(/"([^"]+)"/);
      if (!importPathMatch) {
        return true;
      }

      const importPath = importPathMatch[1];
      if (seenImportPaths.has(importPath)) {
        return false;
      }

      seenImportPaths.add(importPath);
      return true;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+/, "\n")
    .replace(/\n+$/, "");

  const canonicalAliasByImportPath = new Map(
    parseImportEntries(normalizedImportBlock).map((entry) => [entry.importPath, entry.resolvedAlias]),
  );

  for (const { importPath, resolvedAlias } of originalImportEntries) {
    const canonicalAlias = canonicalAliasByImportPath.get(importPath);
    if (canonicalAlias && resolvedAlias !== canonicalAlias) {
      aliasMappings.push({ alias: resolvedAlias, readableAlias: canonicalAlias });
    }
  }

  content = content.replace(importBlockMatch[0], `import (${normalizedImportBlock}\n)`);

  const uniqueAliasMappings = [...new Map(aliasMappings.map((entry) => [entry.alias, entry])).values()];

  for (const { alias, readableAlias } of uniqueAliasMappings) {
    content = content.replace(new RegExp(`\\b${alias}\\b`, "g"), readableAlias);
    content = content.replace(
      new RegExp(`\\b${exportGoIdentifier(alias)}(?=[A-Z])`, "g"),
      exportGoIdentifier(readableAlias),
    );
  }

  fs.writeFileSync(filePath, content, "utf-8");
}

function setOrReplaceStructTag(rawTags, tagName, tagValue) {
  const sanitizedValue = String(tagValue).replace(/"/g, '\\"');
  const nextTag = `${tagName}:"${sanitizedValue}"`;
  const tagPattern = new RegExp(`(^|\\s)${tagName}:"(?:\\\\.|[^"])*"`);

  if (tagPattern.test(rawTags)) {
    return rawTags.replace(tagPattern, (match, leadingWhitespace) => `${leadingWhitespace}${nextTag}`);
  }

  return `${nextTag} ${rawTags}`;
}

function resolveSchemaRef(ref, options) {
  const {
    document,
    inputDir,
    inputPath,
    resolvedSchemaCache,
    seenRefs = new Set(),
    missingFile = "null",
  } = options;

  if (seenRefs.has(ref)) {
    return null;
  }

  if (resolvedSchemaCache.has(ref)) {
    return resolvedSchemaCache.get(ref);
  }

  const { refPath, fragment } = splitRef(ref);
  let targetDocument = document;

  if (refPath) {
    if (/^https?:\/\//.test(refPath)) {
      return null;
    }

    const resolvedRefPath = path.resolve(inputDir, refPath);
    if (!fs.existsSync(resolvedRefPath)) {
      if (missingFile === "throw") {
        throw new Error(`Unable to resolve referenced schema file '${refPath}' from ${inputPath}`);
      }
      return null;
    }

    targetDocument = loadYamlFile(resolvedRefPath);
  }

  let resolvedNode;
  try {
    resolvedNode = getNodeByFragment(targetDocument, fragment, ref);
  } catch (err) {
    if (missingFile === "throw") {
      throw err;
    }
    return null;
  }

  resolvedSchemaCache.set(ref, resolvedNode);
  return resolvedNode;
}

function collectSchemaExtraTags(inputPath) {
  const extraTagsByStruct = new Map();
  const document = loadYamlFile(inputPath) || {};
  const inputDir = path.dirname(inputPath);
  const resolvedSchemaCache = new Map();

  function createPropertyTagEntry(propertyName, propertyDefinition) {
    if (!propertyDefinition || typeof propertyDefinition !== "object") {
      return null;
    }

    const extraTags = propertyDefinition["x-oapi-codegen-extra-tags"];
    const normalizedExtraTags = extraTags && typeof extraTags === "object" ? { ...extraTags } : {};
    const propertyGoType =
      typeof propertyDefinition["x-go-type"] === "string"
        ? rewriteGoTypeAlias(
            propertyDefinition["x-go-type"],
            propertyDefinition["x-go-type-import"],
          )
        : null;
    const itemGoType =
      !propertyGoType &&
      propertyDefinition.type === "array" &&
      propertyDefinition.items &&
      typeof propertyDefinition.items === "object" &&
      typeof propertyDefinition.items["x-go-type"] === "string"
        ? `[]${rewriteGoTypeAlias(
            propertyDefinition.items["x-go-type"],
            propertyDefinition.items["x-go-type-import"],
          )}`
        : null;
    const goType = propertyGoType || itemGoType;
    const goName =
      typeof propertyDefinition["x-go-name"] === "string" &&
      propertyDefinition["x-go-name"].length > 0
        ? propertyDefinition["x-go-name"]
        : propertyName === "id"
          ? "ID"
          : null;
    const optionalPointerOverride = parseOptionalPointerOverride(
      propertyDefinition["x-go-type-skip-optional-pointer"],
    );

    if (
      Object.keys(normalizedExtraTags).length === 0 &&
      !goName &&
      !goType &&
      optionalPointerOverride === null
    ) {
      return null;
    }

    const candidateJsonNames = new Set([propertyName]);
    if (typeof normalizedExtraTags.json === "string" && normalizedExtraTags.json.length > 0) {
      candidateJsonNames.add(normalizedExtraTags.json);
      candidateJsonNames.add(normalizedExtraTags.json.split(",", 1)[0]);
    }

    return {
      propertyName,
      candidateJsonNames: [...candidateJsonNames],
      extraTags: normalizedExtraTags,
      goName,
      goType,
      optionalPointerOverride,
    };
  }

  function collectPropertyTags(schemaDefinition, seenRefs = new Set()) {
    if (!schemaDefinition || typeof schemaDefinition !== "object") {
      return [];
    }

    const propertyTags = new Map();

    if (typeof schemaDefinition.$ref === "string") {
      const resolvedSchema = resolveSchemaRef(schemaDefinition.$ref, {
        document,
        inputDir,
        inputPath,
        resolvedSchemaCache,
        seenRefs,
        missingFile: "throw",
      });
      for (const entry of collectPropertyTags(resolvedSchema, new Set([...seenRefs, schemaDefinition.$ref]))) {
        propertyTags.set(entry.propertyName, entry);
      }
    }

    if (Array.isArray(schemaDefinition.allOf)) {
      for (const subschema of schemaDefinition.allOf) {
        for (const entry of collectPropertyTags(subschema, new Set(seenRefs))) {
          propertyTags.set(entry.propertyName, entry);
        }
      }
    }

    if (schemaDefinition.properties && typeof schemaDefinition.properties === "object") {
      for (const [propertyName, propertyDefinition] of Object.entries(schemaDefinition.properties)) {
        const entry = createPropertyTagEntry(propertyName, propertyDefinition);
        if (entry) {
          propertyTags.set(propertyName, entry);
        }
      }
    }

    return [...propertyTags.values()];
  }

  function appendPropertyTags(structName, schemaDefinition) {
    if (!schemaDefinition || typeof schemaDefinition !== "object") {
      return;
    }

    const propertyTags = collectPropertyTags(schemaDefinition);

    if (propertyTags.length > 0) {
      extraTagsByStruct.set(structName, propertyTags);
    }
  }

  function toGeneratedStructName(schemaName) {
    if (!schemaName) {
      return schemaName;
    }

    return schemaName.charAt(0).toUpperCase() + schemaName.slice(1);
  }
  const componentSchemas = document.components?.schemas || {};

  for (const [schemaName, schemaDefinition] of Object.entries(componentSchemas)) {
    if (!schemaDefinition || typeof schemaDefinition !== "object") {
      continue;
    }

    appendPropertyTags(schemaName, schemaDefinition);
    appendPropertyTags(toGeneratedStructName(schemaName), schemaDefinition);
  }

  return extraTagsByStruct;
}

function collectGeneratedStructTags(filePath) {
  const lines = fs.readFileSync(filePath, "utf-8").split("\n");
  const generatedTagsByStruct = new Map();
  let currentStructName = null;
  let structDepth = 0;
  const anonymousStructFields = [];

  for (const line of lines) {
    const structMatch = line.match(/^type\s+(\w+)\s+struct\s*\{$/);
    if (structMatch) {
      currentStructName = structMatch[1];
      structDepth = 1;
      if (!generatedTagsByStruct.has(currentStructName)) {
        generatedTagsByStruct.set(currentStructName, new Map());
      }
      continue;
    }

    if (!currentStructName) {
      continue;
    }

    const anonymousStructEndMatch = line.match(/^\s*}\s*`([^`]*)`/);
    if (anonymousStructEndMatch && anonymousStructFields.length > 0) {
      const rawTags = anonymousStructEndMatch[1];
      const jsonMatch = rawTags.match(/json:"([^",]+)(?:,[^"]*)?"/);
      const fieldName = anonymousStructFields.pop();
      if (jsonMatch) {
        generatedTagsByStruct
          .get(currentStructName)
          .set(jsonMatch[1], {
            rawTags,
            fieldName,
          });
      }
    }

    if (structDepth === 1) {
      const anonymousStructStartMatch = line.match(/^\s*(\w+)\s+.+\bstruct\s*\{$/);
      if (anonymousStructStartMatch) {
        anonymousStructFields.push(anonymousStructStartMatch[1]);
      }

      const fieldMatch = line.match(/^\s*\w+[^`]*`([^`]*)`/);
      if (fieldMatch) {
        const rawTags = fieldMatch[1];
        const jsonMatch = rawTags.match(/json:"([^",]+)(?:,[^"]*)?"/);
        if (jsonMatch) {
          generatedTagsByStruct
            .get(currentStructName)
            .set(jsonMatch[1], {
              rawTags,
              fieldName: line.trim().split(/\s+/, 2)[0],
            });
        }
      }
    }

    const opens = (line.match(/\bstruct\s*\{/g) || []).length;
    const closes = /^\s*}/.test(line) ? 1 : 0;
    structDepth += opens - closes;

    if (structDepth <= 0) {
      currentStructName = null;
      structDepth = 0;
    }
  }

  return generatedTagsByStruct;
}

function addSchemaExtraTags(filePath, inputPath) {
  const extraTagsByStruct = collectSchemaExtraTags(inputPath);
  if (extraTagsByStruct.size === 0) {
    return;
  }

  function mergeTag(rawTags, tagName, tagValue) {
    const sanitizedValue = String(tagValue).replace(/"/g, '\\"');
    const tagPattern = new RegExp(`${tagName}:"[^"]*"`);

    if (tagPattern.test(rawTags)) {
      return rawTags.replace(tagPattern, `${tagName}:"${sanitizedValue}"`);
    }

    return `${tagName}:"${sanitizedValue}" ${rawTags}`;
  }

  const lines = fs.readFileSync(filePath, "utf-8").split("\n");
  let currentStructName = null;
  let structDepth = 0;
  const anonymousStructFields = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const structMatch = line.match(/^type\s+(\w+)\s+struct\s*\{$/);
    if (structMatch) {
      currentStructName = structMatch[1];
      structDepth = 1;
      continue;
    }

    if (!currentStructName) {
      continue;
    }

    const anonymousStructEndMatch = line.match(/^(\s*})\s*`([^`]*)`/);
    if (anonymousStructEndMatch && anonymousStructFields.length > 0) {
      const rawTags = anonymousStructEndMatch[2];
      const jsonMatch = rawTags.match(/json:"([^",]+)(?:,[^"]*)?"/);
      const propertyTags = jsonMatch
        ? extraTagsByStruct
            .get(currentStructName)
            ?.find((entry) => entry.candidateJsonNames.includes(jsonMatch[1]))
        : null;

      if (propertyTags) {
        let updatedTags = rawTags;

        for (const [tagName, tagValue] of Object.entries(propertyTags.extraTags)) {
          updatedTags = setOrReplaceStructTag(updatedTags, tagName, tagValue);
        }

        if (updatedTags !== rawTags) {
          lines[index] = line.replace(`\`${rawTags}\``, `\`${updatedTags}\``);
        }
      }

      anonymousStructFields.pop();
    }

    if (structDepth === 1) {
      const anonymousStructStartMatch = line.match(/^\s*(\w+)\s+.+\bstruct\s*\{$/);
      if (anonymousStructStartMatch) {
        anonymousStructFields.push(anonymousStructStartMatch[1]);
      }

      const fieldMatch = line.match(/^\s*\w+[^`]*`([^`]*)`/);
      if (fieldMatch) {
        const rawTags = fieldMatch[1];
        const jsonMatch = rawTags.match(/json:"([^",]+)(?:,[^"]*)?"/);
        if (jsonMatch) {
          const propertyTags = extraTagsByStruct
            .get(currentStructName)
            ?.find((entry) => entry.candidateJsonNames.includes(jsonMatch[1]));

          if (propertyTags) {
            let updatedLine = line;
            let updatedTags = rawTags;

            if (propertyTags.goName) {
              const fieldNameMatch = updatedLine.match(/^(\s*)(\w+)(\s+.+`[^`]*`)$/);
              if (fieldNameMatch && fieldNameMatch[2] !== propertyTags.goName) {
                updatedLine = `${fieldNameMatch[1]}${propertyTags.goName}${fieldNameMatch[3]}`;
              }
            }

            if (propertyTags.goType) {
              const fieldTypeMatch = updatedLine.match(/^(\s*\w+\s+)(\S+)(\s+`[^`]*`.*)$/);
              if (fieldTypeMatch) {
                const nextFieldType = applyGoTypeOverride(
                  fieldTypeMatch[2],
                  propertyTags.goType,
                  propertyTags.optionalPointerOverride,
                );

                if (fieldTypeMatch[2] !== nextFieldType) {
                  updatedLine = `${fieldTypeMatch[1]}${nextFieldType}${fieldTypeMatch[3]}`;
                }
              }
            }

            for (const [tagName, tagValue] of Object.entries(propertyTags.extraTags)) {
              updatedTags = setOrReplaceStructTag(updatedTags, tagName, tagValue);
            }

            if (updatedTags !== rawTags) {
              updatedLine = updatedLine.replace(`\`${rawTags}\``, `\`${updatedTags}\``);
            }

            lines[index] = updatedLine;
          }
        }
      }
    }

    const opens = (line.match(/\bstruct\s*\{/g) || []).length;
    const closes = /^\s*}/.test(line) ? 1 : 0;
    structDepth += opens - closes;

    if (structDepth <= 0) {
      currentStructName = null;
      structDepth = 0;
    }
  }

  fs.writeFileSync(filePath, lines.join("\n"), "utf-8");
}

/**
 * oapi-codegen names the alias of a parameter that $refs another package after
 * an opaque import number and the referenced parameter (`ExternalRef0Page`).
 * Declare it under the construct's own parameter names instead (`Page`).
 *
 * Only that opaque name is matched. A looser match, such as "ends in Page",
 * also hits the construct's own aliases (`FeedPagesize` for `pagesize`,
 * `FeaturesPage` for `page`) and drops them.
 *
 * Runs before rewriteExternalRefAliases, which makes the prefix readable for
 * some files and leaves it opaque for others, depending on which imports
 * oapi-codegen kept.
 */
function restoreSharedParameterAliases(filePath, inputPath, importMappings) {
  const document = loadYamlFile(inputPath) || {};
  const parametersByAlias = new Map();
  let content = fs.readFileSync(filePath, "utf-8");

  for (const [parameterName, definition] of Object.entries(document.components?.parameters || {})) {
    const [refPath, pointer] = String(definition?.$ref || "").split("#");
    const importPath = importMappings[toPosixPath(refPath)];
    if (!pointer || !importPath || importPath === "-") {
      continue;
    }

    const sharedName = exportGoIdentifier(pointer.split("/").pop());
    const aliasMatch = content.match(new RegExp(`^type (ExternalRef\\d+${sharedName}) = `, "m"));
    if (!aliasMatch) {
      throw new Error(
        `No generated Go alias found for shared parameter '${parameterName}' (${definition.$ref})`,
      );
    }

    // Two parameters that $ref the same shared one get a single alias between them.
    const [, aliasName] = aliasMatch;
    parametersByAlias.set(aliasName, [...(parametersByAlias.get(aliasName) || []), parameterName]);
  }

  for (const [aliasName, parameterNames] of parametersByAlias) {
    const declarationPattern = new RegExp(`(?:^//.*\\n)*^type ${aliasName} = (.+)$`, "m");
    const [, typeExpression] = content.match(declarationPattern);
    const declarations = parameterNames.map((parameterName) => {
      const exportedName = exportGoIdentifier(parameterName);
      return `// ${exportedName} defines model for ${parameterName}.\ntype ${exportedName} = ${typeExpression}`;
    });
    content = content.replace(declarationPattern, () => declarations.join("\n\n"));
  }

  fs.writeFileSync(filePath, content, "utf-8");
}

function validateReadableImportAliases(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const opaqueAliases = [...content.matchAll(/\bexternalRef\d+\b/g)].map((match) => match[0]);

  if (opaqueAliases.length > 0) {
    throw new Error(
      `Generated Go file still contains opaque import aliases: ${[...new Set(opaqueAliases)].join(", ")}`,
    );
  }
}
function validateGeneratedDbTags(filePath, inputPath) {
  const extraTagsByStruct = collectSchemaExtraTags(inputPath);
  const generatedTagsByStruct = collectGeneratedStructTags(filePath);
  const failures = [];

  for (const [structName, propertyTags] of extraTagsByStruct.entries()) {
    const generatedPropertyTags = generatedTagsByStruct.get(structName);
    if (!generatedPropertyTags) {
      continue;
    }

    for (const entry of propertyTags) {
      const { propertyName, candidateJsonNames, extraTags } = entry;
      const generatedField = candidateJsonNames
        .map((candidateName) => generatedPropertyTags.get(candidateName))
        .find(Boolean);

      if (Object.prototype.hasOwnProperty.call(extraTags, "db")) {
        const expectedDbTag = `db:"${String(extraTags.db).replace(/"/g, '\\"')}"`;
        if (!generatedField || !generatedField.rawTags.includes(expectedDbTag)) {
          failures.push(
            `${structName}.${propertyName} expected ${expectedDbTag} in generated tags`,
          );
        }
      }

      if (entry.goName && generatedField && generatedField.fieldName !== entry.goName) {
        failures.push(
          `${structName}.${propertyName} expected field name ${entry.goName} but generated ${generatedField.fieldName}`,
        );
      } else if (entry.goName && !generatedField) {
        failures.push(
          `${structName}.${propertyName} expected field name ${entry.goName} but no generated field was found`,
        );
      }
    }
  }

  if (failures.length > 0) {
    throw new Error(
      "Generated Go structs do not match schema-declared tags or field names:\n" +
        failures.map((failure) => `  - ${failure}`).join("\n"),
    );
  }
}

/**
 * Verify that every schema property's json tag in the generated Go code
 * matches the schema property name. This is the belt-and-suspenders check
 * that catches oapi-codegen regressions or post-processing bugs.
 *
 * The property name IS the json tag (oapi-codegen hardcodes this). When
 * x-oapi-codegen-extra-tags.json is declared it may replace the tag, but
 * Rule 27 in the validator already ensures it equals the property name.
 * This function confirms the generated output is consistent end-to-end.
 */
function validateGeneratedJsonTags(filePath, inputPath) {
  const generatedTagsByStruct = collectGeneratedStructTags(filePath);
  const document = loadYamlFile(inputPath) || {};
  const componentSchemas = document.components?.schemas || {};
  const failures = [];

  function toStructName(schemaName) {
    if (!schemaName) return schemaName;
    return schemaName.charAt(0).toUpperCase() + schemaName.slice(1);
  }

  for (const [schemaName, schemaDef] of Object.entries(componentSchemas)) {
    if (!schemaDef || typeof schemaDef !== "object") continue;

    const structName = toStructName(schemaName);
    const generatedProps = generatedTagsByStruct.get(structName);
    if (!generatedProps) continue;

    // Collect all property names from this schema (including allOf)
    const propertyNames = new Set();
    function collectProps(def) {
      if (!def || typeof def !== "object") return;
      if (def.properties) {
        for (const name of Object.keys(def.properties)) {
          propertyNames.add(name);
        }
      }
      if (Array.isArray(def.allOf)) {
        for (const sub of def.allOf) {
          // Only collect inline properties, not $ref schemas (those become
          // their own structs and are validated separately).
          if (!sub.$ref) collectProps(sub);
        }
      }
    }
    collectProps(schemaDef);

    for (const propName of propertyNames) {
      // The expected json tag base name. If x-oapi-codegen-extra-tags.json
      // is declared, it may differ (e.g. adding omitempty or suppressing
      // with "-"). In those cases the explicit tag is authoritative and
      // Rule 27 validates it matches the property name, so we skip here.
      const propDef = schemaDef.properties?.[propName];
      const explicitJson = propDef?.["x-oapi-codegen-extra-tags"]?.json;
      if (explicitJson !== undefined) {
        // Explicit override — validated by Rule 27; skip here.
        continue;
      }

      // Fields excluded from serialization (json:"-") are not expected.
      const generatedField = generatedProps.get(propName);
      if (!generatedField) {
        // Property may be from a $ref that oapi-codegen inlines differently,
        // or a property that maps to an embedded struct. Not finding it in
        // the flat struct fields is not necessarily an error — skip.
        continue;
      }

      // Verify the json tag base name matches the property name.
      const jsonMatch = generatedField.rawTags.match(/json:"([^",]+)(?:,[^"]*)?"/);
      if (!jsonMatch) {
        failures.push(
          `${structName}.${propName} — no json tag found in generated tags: \`${generatedField.rawTags}\``,
        );
        continue;
      }

      const generatedJsonName = jsonMatch[1];
      if (generatedJsonName !== propName && generatedJsonName !== "-") {
        failures.push(
          `${structName}.${propName} — json tag "${generatedJsonName}" does not match ` +
            `schema property name "${propName}"`,
        );
      }
    }
  }

  if (failures.length > 0) {
    throw new Error(
      "Generated Go json tags do not match schema property names:\n" +
        failures.map((f) => `  - ${f}`).join("\n"),
    );
  }
}

function toPosixPath(filePath) {
  return filePath.split(path.sep).join("/");
}

function splitRef(ref) {
  const hashIndex = ref.indexOf("#");
  if (hashIndex === -1) {
    return { refPath: ref, fragment: "" };
  }

  return {
    refPath: ref.slice(0, hashIndex),
    fragment: ref.slice(hashIndex + 1),
  };
}

function decodeJsonPointerSegment(segment) {
  return segment.replace(/~1/g, "/").replace(/~0/g, "~");
}

function getNodeByFragment(targetDocument, fragment, ref) {
  if (!fragment) {
    return targetDocument;
  }

  if (!fragment.startsWith("/")) {
    throw new Error(`Unsupported JSON pointer fragment '${fragment}' in ref '${ref}'`);
  }

  let currentNode = targetDocument;
  for (const segment of fragment.slice(1).split("/").map(decodeJsonPointerSegment)) {
    if (!currentNode || typeof currentNode !== "object" || !(segment in currentNode)) {
      throw new Error(`Unable to resolve ref '${ref}' while generating Go models`);
    }
    currentNode = currentNode[segment];
  }

  return currentNode;
}

function loadYamlFile(filePath) {
  try {
    return yaml.load(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    throw new Error(`Failed to parse schema file ${filePath}: ${err.message}`);
  }
}

function collectPreferredImportAliases(inputPath) {
  const preferredAliases = new Map();
  const document = loadYamlFile(inputPath) || {};
  const inputDir = path.dirname(inputPath);
  const resolvedSchemaCache = new Map();

  function visitNode(node, seenRefs = new Set()) {
    if (Array.isArray(node)) {
      for (const item of node) {
        visitNode(item, seenRefs);
      }
      return;
    }

    if (!node || typeof node !== "object") {
      return;
    }

    if (
      node["x-go-type-import"] &&
      typeof node["x-go-type-import"] === "object" &&
      typeof node["x-go-type-import"].path === "string" &&
      typeof node["x-go-type-import"].name === "string" &&
      node["x-go-type-import"].name.length > 0
    ) {
      preferredAliases.set(node["x-go-type-import"].path, node["x-go-type-import"].name);
    }

    if (typeof node.$ref === "string") {
      const resolved = resolveSchemaRef(node.$ref, {
        document,
        inputDir,
        inputPath,
        resolvedSchemaCache,
        seenRefs,
        missingFile: "null",
      });
      if (resolved) {
        visitNode(resolved, new Set([...seenRefs, node.$ref]));
      }
    }

    for (const value of Object.values(node)) {
      visitNode(value, seenRefs);
    }
  }

  visitNode(document);
  return preferredAliases;
}

function collectRefs(node, refs = new Set()) {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectRefs(item, refs);
    }
    return refs;
  }

  if (!node || typeof node !== "object") {
    return refs;
  }

  if (typeof node.$ref === "string") {
    refs.add(node.$ref);
  }

  for (const value of Object.values(node)) {
    collectRefs(value, refs);
  }

  return refs;
}

function getPackageRoot(pkg) {
  return path.dirname(paths.fromRoot(pkg.openapiPath));
}

function getPackageKey(pkg) {
  return `${pkg.version}/${pkg.dirName}`;
}

/**
 * Go import overrides for packages where the Go models live at a
 * different path than the schema version would imply.
 */
const GO_IMPORT_OVERRIDES = {
  // Core types are unversioned — all versions resolve to models/core.
  "v1alpha1/core": "github.com/meshery/schemas/models/core",
  "v1beta1/core": "github.com/meshery/schemas/models/core",
  // v1beta2/core $ref resolution still maps to models/core for all packages
  // EXCEPT designs, which use explicit x-go-type-import with corev1beta2 alias.
  // models/v1beta2/core is generated separately (not excluded) for ResolvedAlias
  // with camelCase wire tags.
  "v1beta2/core": "github.com/meshery/schemas/models/core",
  "v1beta2/catalog": "github.com/meshery/schemas/models/v1alpha2/catalog",
};

function getPackageImportPath(pkg) {
  const key = `${pkg.version}/${pkg.dirName}`;
  return GO_IMPORT_OVERRIDES[key] || `github.com/meshery/schemas/models/${pkg.version}/${pkg.name}`;
}

function findPackageForFile(filePath) {
  const resolvedFile = fs.existsSync(filePath)
    ? fs.realpathSync(filePath)
    : path.resolve(filePath);
  const packages = config
    .getSchemaPackages()
    .map((pkg) => ({ ...pkg, root: getPackageRoot(pkg) }))
    .sort((left, right) => right.root.length - left.root.length);

  return (
    packages.find((pkg) => {
      const packageRoot = pkg.root;
      return (
        resolvedFile === packageRoot ||
        resolvedFile.startsWith(`${packageRoot}${path.sep}`)
      );
    }) || null
  );
}

const componentRefCache = new Map();

function findPackageComponentRef(targetPkg, targetFile, fragment = "") {
  const cacheKey = `${getPackageKey(targetPkg)}:${targetFile}#${fragment}`;
  if (componentRefCache.has(cacheKey)) {
    return componentRefCache.get(cacheKey);
  }

  const apiPath = paths.fromRoot(targetPkg.openapiPath);
  const apiDocument = loadYamlFile(apiPath) || {};
  const components = apiDocument.components || {};
  const matches = [];

  for (const [kind, definitions] of Object.entries(components)) {
    if (!definitions || typeof definitions !== "object") {
      continue;
    }

    for (const [name, definition] of Object.entries(definitions)) {
      if (!definition || typeof definition !== "object") {
        continue;
      }

      if (typeof definition.$ref !== "string" || definition.$ref.startsWith("#")) {
        continue;
      }

      const { refPath, fragment: componentFragment } = splitRef(definition.$ref);
      const resolvedComponentRef = path.resolve(path.dirname(apiPath), refPath);
      const resolvedTarget = fs.existsSync(targetFile)
        ? fs.realpathSync(targetFile)
        : path.resolve(targetFile);

      if (
        resolvedComponentRef === resolvedTarget &&
        componentFragment === fragment
      ) {
        matches.push({ kind, name });
      }
    }
  }

  if (matches.length > 1) {
    throw new Error(
      `Multiple component refs found for ${targetFile} in ${targetPkg.openapiPath}`,
    );
  }

  const match = matches[0] || null;
  componentRefCache.set(cacheKey, match);
  return match;
}

function transformRefs(node, transformRef) {
  if (Array.isArray(node)) {
    for (const item of node) {
      transformRefs(item, transformRef);
    }
    return;
  }

  if (!node || typeof node !== "object") {
    return;
  }

  if (typeof node.$ref === "string") {
    node.$ref = transformRef(node.$ref);
  }

  for (const value of Object.values(node)) {
    transformRefs(value, transformRef);
  }
}

function stagePackageSources(currentPkg, sourceInputPath) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `meshery-oapi-src-${currentPkg.name}-`));
  const tempConstructsRoot = path.join(tempDir, "schemas", "constructs");
  const realConstructsRoot = paths.fromRoot(config.paths.schemasDir);
  const versionDirs = fs.readdirSync(realConstructsRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));

  for (const versionEntry of versionDirs) {
    if (!versionEntry.isDirectory()) {
      continue;
    }

    const versionName = versionEntry.name;
    const realVersionPath = path.join(realConstructsRoot, versionName);
    const tempVersionPath = path.join(tempConstructsRoot, versionName);
    fs.mkdirSync(tempVersionPath, { recursive: true });

    for (const entry of fs.readdirSync(realVersionPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const realEntryPath = path.join(realVersionPath, entry.name);
      const tempEntryPath = path.join(tempVersionPath, entry.name);
      const isCurrentPackage =
        versionName === currentPkg.version && entry.name === currentPkg.dirName;

      if (isCurrentPackage) {
        fs.cpSync(realEntryPath, tempEntryPath, { recursive: true });
        continue;
      }

      fs.symlinkSync(realEntryPath, tempEntryPath);
    }
  }

  const stagedPackageRoot = path.join(
    tempConstructsRoot,
    currentPkg.version,
    currentPkg.dirName,
  );
  const stagedFiles = paths.findFiles(stagedPackageRoot, /\.(yml|yaml)$/);

  for (const stagedFile of stagedFiles) {
    const document = loadYamlFile(stagedFile);
    if (!document || typeof document !== "object") {
      continue;
    }

    transformRefs(document, (ref) => {
      if (typeof ref !== "string" || ref.startsWith("#") || /^https?:\/\//.test(ref)) {
        return ref;
      }

      const { refPath, fragment } = splitRef(ref);
      if (!refPath) {
        return ref;
      }

      const resolvedRef = path.resolve(path.dirname(stagedFile), refPath);
      const targetPkg = findPackageForFile(resolvedRef);
      if (!targetPkg || getPackageKey(targetPkg) === getPackageKey(currentPkg)) {
        return ref;
      }

      if (path.basename(resolvedRef) === "api.yml") {
        return ref;
      }

      const componentRef = findPackageComponentRef(targetPkg, resolvedRef, fragment);
      if (!componentRef) {
        return ref;
      }

      const targetApiPath = path.join(
        tempConstructsRoot,
        targetPkg.version,
        targetPkg.dirName,
        "api.yml",
      );
      const relativeApiPath = toPosixPath(
        path.relative(path.dirname(stagedFile), targetApiPath),
      );

      return `${relativeApiPath}#/components/${componentRef.kind}/${componentRef.name}`;
    });

    fs.writeFileSync(stagedFile, yaml.dump(document), "utf-8");
  }

  return {
    tempDir,
    inputPath: path.join(stagedPackageRoot, path.basename(sourceInputPath)),
  };
}

function resolveGoInputSchemaPath(pkg) {
  const defaultInputPath = paths.fromRoot(config.getInputSchemaPath(pkg));

  if (pkg.version === "v1alpha3" && pkg.name === "relationship") {
    const relationshipSourcePath = path.join(
      path.dirname(defaultInputPath),
      "relationship.yaml",
    );

    if (paths.fileExists(relationshipSourcePath)) {
      return relationshipSourcePath;
    }
  }

  return defaultInputPath;
}

function buildImportMappings(currentPkg, entryPath) {
  const currentPackageKey = getPackageKey(currentPkg);
  const currentPackageRoot = path.dirname(entryPath);
  const visitedFiles = new Set();
  const pendingFiles = [path.resolve(entryPath)];
  const importMappings = {};

  while (pendingFiles.length > 0) {
    const currentFile = pendingFiles.pop();
    if (visitedFiles.has(currentFile)) {
      continue;
    }

    visitedFiles.add(currentFile);
    const document = loadYamlFile(currentFile);
    const refs = collectRefs(document);

    for (const ref of refs) {
      if (typeof ref !== "string" || ref.startsWith("#")) {
        continue;
      }

      const [refPath] = ref.split("#", 1);
      if (!refPath || /^https?:\/\//.test(refPath)) {
        continue;
      }

      const resolvedRef = path.resolve(path.dirname(currentFile), refPath);
      if (!fs.existsSync(resolvedRef)) {
        throw new Error(
          `Unable to resolve external reference '${refPath}' from ${currentFile}`,
        );
      }

      const isCurrentPackageRef =
        resolvedRef === currentPackageRoot ||
        resolvedRef.startsWith(`${currentPackageRoot}${path.sep}`);

      if (isCurrentPackageRef) {
        importMappings[toPosixPath(refPath)] = "-";

        pendingFiles.push(resolvedRef);
        continue;
      }

      const targetPkg = findPackageForFile(resolvedRef);
      if (!targetPkg) {
        pendingFiles.push(resolvedRef);
        continue;
      }

      if (getPackageKey(targetPkg) === currentPackageKey) {
        importMappings[toPosixPath(refPath)] = "-";

        pendingFiles.push(resolvedRef);
        continue;
      }

      const normalizedRefPath = toPosixPath(refPath);
      const importPath = getPackageImportPath(targetPkg);
      const existingImportPath = importMappings[normalizedRefPath];

      if (existingImportPath && existingImportPath !== importPath) {
        throw new Error(
          `Conflicting import mappings for '${normalizedRefPath}': ` +
            `${existingImportPath} vs ${importPath}`,
        );
      }

      importMappings[normalizedRefPath] = importPath;
    }
  }

  return importMappings;
}

function createGeneratorConfig(pkg, inputPath, tempDir, enableServerGeneration) {
  const baseConfigPath = paths.fromRoot(config.paths.openapiConfig);
  const baseConfig = loadYamlFile(baseConfigPath) || {};
  const importMappings = {
    ...(baseConfig["import-mapping"] || {}),
    ...buildImportMappings(pkg, inputPath),
  };
  const tempConfigPath = path.join(tempDir, "openapi.config.yml");

  const generatedConfig = {
      ...baseConfig,
      package: pkg.name,
      "import-mapping": {
        ...(baseConfig["import-mapping"] || {}),
        ...buildImportMappings(pkg, inputPath),
      },
      "output-options": {
        ...(baseConfig["output-options"] || {}),
        "skip-fmt": true,
      },
  };
  
  fs.writeFileSync(tempConfigPath, yaml.dump(generatedConfig), "utf-8");

  return {
    tempDir,
    tempConfigPath,
  };
}
/**
 * Generate Go models for a single package
 * @param {Object} pkg - Package definition
 * @returns {Promise<void>}
 */
function isPilotServerPackage(pkg) {
  return GENERATE_SERVER && ["key", "keychain", "feature"].includes(pkg.name);
}
function runOapiCodegen({
  pkg,
  configPath,
  inputPath,
  outputPath,
  generateTargets,
  timeoutMs = 300000,
  skipFmt = false,
}) {
  let targets = generateTargets;
  if (skipFmt) {
    targets = `${generateTargets},skip-fmt`;
  }

  const repoRoot = process.cwd();
  const resolvedConfigPath = path.isAbsolute(configPath)
    ? path.relative(repoRoot, configPath)
    : configPath;
  const resolvedInputPath = path.isAbsolute(inputPath)
    ? path.relative(repoRoot, inputPath)
    : inputPath;
  const resolvedOutputPath = path.isAbsolute(outputPath)
    ? path.relative(repoRoot, outputPath)
    : outputPath;

  const command = [
    oapiCodegenBinary,
    `--config "${resolvedConfigPath}"`,
    `--package "${pkg.name}"`,
    `-generate ${targets}`,
    `-o "${resolvedOutputPath}"`,
    `"${resolvedInputPath}"`,
  ].join(" ");

  console.log(`\n>>> START ${pkg.name} : ${generateTargets}`);
  console.log(`>>> OUTPUT: ${outputPath}`);
  console.log(`>>> COMMAND: ${command}`);

  const startTime = Date.now();

  try {
    execSync(command, { stdio: "inherit", timeout: timeoutMs });
  } catch (err) {
    const elapsedSeconds = ((Date.now() - startTime) / 1000).toFixed(1);
    if (err.killed) {
      console.error(
        `!!! oapi-codegen ${generateTargets} timed out after ${elapsedSeconds}s for package ${pkg.name}`,
      );
    } else {
      console.error(
        `!!! oapi-codegen ${generateTargets} failed after ${elapsedSeconds}s for package ${pkg.name}`,
      );
    }
    throw err;
  }

  const elapsedSeconds = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`<<< END ${pkg.name} : ${generateTargets} (${elapsedSeconds}s)\n`);
}
function postProcessGeneratedGoFile(outputPath, inputPath, options = {}) {
  const {
    addYaml = false,
    addExtraTags = false,
    rewriteRefs = false,
    validateDbTags = false,
    validateJsonTags = false,
    addCompatibilityAliases = false,
    normalizeUuid = true,
    ensureImports = true,
    removeSelfAliases = true,
    validateReadableAliases = true,
  } = options;

  if (addYaml) {
    addYamlTags(outputPath);
  }

  if (removeSelfAliases) {
    removeSelfReferentialAliases(outputPath);
  }

  if (addExtraTags) {
    addSchemaExtraTags(outputPath, inputPath);
  }

  if (rewriteRefs) {
    rewriteExternalRefAliases(outputPath, inputPath);
  }

  if (validateReadableAliases) {
    validateReadableImportAliases(outputPath);
  }

  if (addCompatibilityAliases) {
    addCompatibilityParameterAliases(outputPath, inputPath);
  }

  if (normalizeUuid) {
    normalizeUuidType(outputPath);
  }

  fixMalformedPointerTypeExpressions(outputPath);

  if (ensureImports) {
    ensureRequiredImports(outputPath);
  }

  if (validateDbTags) {
    validateGeneratedDbTags(outputPath, inputPath);
  }

  if (validateJsonTags) {
    validateGeneratedJsonTags(outputPath, inputPath);
  }
}

function ensureSpecAccessor(specOutputPath) {
  if (!fs.existsSync(specOutputPath)) {
    throw new Error(`Expected generated spec file not found: ${specOutputPath}`);
  }

  let content = fs.readFileSync(specOutputPath, "utf-8");

  if (
    !content.includes("func Spec() []byte") &&
    content.includes("func GetSwagger()")
  ) {
    content += `

func Spec() []byte {
\treturn rawSpec
}
`;
    fs.writeFileSync(specOutputPath, content, "utf-8");
  }
}

/**
 * Optional follow-up step:
 * If strict-server params are emitted inside server.go instead of params.go,
 * this function can later be upgraded to extract all `*Params` structs into
 * a separate params.go file. For now it creates no file and keeps server.go
 * intact unless you implement splitting.
 */
function maybeExtractParamsFile(serverOutputPath, paramsOutputPath) {
  // Intentionally no-op for the first pass.
  // If your acceptance criteria must require a physical params.go immediately,
  // implement extraction logic here.
  return { serverOutputPath, paramsOutputPath };
}

/**
 * Generate Go models for a single package
 * @param {Object} pkg - Package definition
 * @returns {Promise<void>}
 */
async function generateGoModels(pkg) {
  const outputPath = paths.fromRoot(config.getGoOutputPath(pkg));
  const outputDir = path.dirname(outputPath);
  const sourceInputPath = resolveGoInputSchemaPath(pkg);

  if (!paths.fileExists(sourceInputPath)) {
    logger.warn(`Schema not found: ${sourceInputPath}, skipping ${pkg.name}`);
    return;
  }

  paths.ensureParentDir(outputPath);

  logger.step(`Generating Go models: ${pkg.name} (${pkg.version})...`);

  let tempDir;
  try {
    const stagedSources = stagePackageSources(pkg, sourceInputPath);
    tempDir = stagedSources.tempDir;

    const inputPath = stagedSources.inputPath;
    const enableServerGeneration = isPilotServerPackage(pkg);

    const generatedConfig = createGeneratorConfig(
      pkg,
      inputPath,
      tempDir,
      enableServerGeneration,
    );

    const typesOutputPath = outputPath;
    const serverOutputPath = path.join(outputDir, "server.go");
    const specOutputPath = path.join(outputDir, "spec.go");
    const paramsOutputPath = path.join(outputDir, "params.go");

    runOapiCodegen({
      pkg,
      configPath: generatedConfig.tempConfigPath,
      inputPath,
      outputPath: typesOutputPath,
      generateTargets: "types",
      skipFmt: true,
    });

    postProcessGeneratedGoFile(typesOutputPath, inputPath, {
      addYaml: true,
      addExtraTags: true,
      rewriteRefs: true,
      validateDbTags: true,
      validateJsonTags: true,
      addCompatibilityAliases: true,
    });

    if (!enableServerGeneration) {
      writeGeneratedHelperFile(pkg, outputDir);
      logger.success("Generated: " + paths.relativePath(typesOutputPath));
      return;
    }

    runOapiCodegen({
      pkg,
      configPath: generatedConfig.tempConfigPath,
      inputPath,
      outputPath: serverOutputPath,
      generateTargets: "std-http",
    });

    postProcessGeneratedGoFile(serverOutputPath, inputPath, {
      addYaml: false,
      addExtraTags: false,
      rewriteRefs: true,
      validateDbTags: false,
      validateJsonTags: false,
      addCompatibilityAliases: false,
    });

    runOapiCodegen({
      pkg,
      configPath: generatedConfig.tempConfigPath,
      inputPath,
      outputPath: specOutputPath,
      generateTargets: "spec",
    });

    postProcessGeneratedGoFile(specOutputPath, inputPath, {
      addYaml: false,
      addExtraTags: false,
      rewriteRefs: false,
      validateDbTags: false,
      validateJsonTags: false,
      addCompatibilityAliases: false,
      validateReadableAliases: false,
    });

    ensureSpecAccessor(specOutputPath);

    maybeExtractParamsFile(serverOutputPath, paramsOutputPath);

    writeGeneratedHelperFile(pkg, outputDir);

    logger.success(
      `Generated: ${paths.relativePath(typesOutputPath)}, ` +
        `${paths.relativePath(serverOutputPath)}, ` +
        `${paths.relativePath(specOutputPath)}`,
    );
  } catch (err) {
    throw new Error(
      `Go model generation failed for ${pkg.name}: ${err.message}`,
    );
  } finally {
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}
/**
 * Check prerequisites
 */
function checkPrerequisites() {
  // Check for oapi-codegen
  const resolved = resolveOapiCodegenBinary();
  if (!resolved) {
    logger.error("oapi-codegen not found.");
    logger.info(
      "Install it with: go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@latest",
    );
    process.exit(1);
  }

  oapiCodegenBinary = resolved;
  // Generated Go must be gofmt-clean as generated.
  requireGofmt(logger);
}

/**
 * Main entry point
 */
async function main() {
  const startTime = Date.now();

  try {
    // Change to project root
    process.chdir(paths.getProjectRoot());

    // Add Go bin to PATH
    const goPath = process.env.GOPATH || `${process.env.HOME || process.env.USERPROFILE}/go`;
    process.env.PATH = `${path.join(goPath, "bin")}${path.delimiter}${process.env.PATH}`;

    logger.header("🔧 Starting Go code generation...");

    // Check prerequisites
    checkPrerequisites();

    // Discover packages dynamically
    const packageFilter = process.env.SCHEMA_PACKAGE
      ? new Set(
          process.env.SCHEMA_PACKAGE.split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        )
      : null;
    const excludeFromGo = new Set(config.excludeFromGoGeneration || []);
    const schemaPackages = config.getSchemaPackages().filter((pkg) => {
      const packageKey = `${pkg.version}/${pkg.dirName}`;
      if (excludeFromGo.has(packageKey)) {
        return false;
      }
      if (!packageFilter) {
        return true;
      }

      return (
        packageFilter.has(pkg.name) ||
        packageFilter.has(pkg.dirName) ||
        packageFilter.has(packageKey)
      );
    });
    logger.info(`Discovered ${schemaPackages.length} schema packages`);

    if (schemaPackages.length === 0) {
      logger.error("No schema packages found!");
      process.exit(1);
    }

    // Generate Go models for all packages
    for (const pkg of schemaPackages) {
      await generateGoModels(pkg);
    }

    // A filtered run does not regenerate every package, so only a full run
    // decides which output is orphaned.
    if (!packageFilter) {
      for (const dir of generatedOutputs.pruneOrphanedGoOutputs(paths.getProjectRoot())) {
        logger.info(`Removed output of removed construct: ${dir}`);
      }
    }

    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.blank();
    logger.success(`Go code generation complete! (${duration}s)`);
    logger.outputFiles(["models/<version>/<package>/*.go"]);
  } catch (err) {
    logger.error(err.message);
    process.exit(1);
  }
}

module.exports = {
  addYamlTags,
  buildImportMappings,
  collectRefs,
  createGeneratorConfig,
  findPackageForFile,
  generateGoModels,
  loadYamlFile,
  main,
  restoreSharedParameterAliases,
  stagePackageSources,
};

if (require.main === module) {
  main();
}
