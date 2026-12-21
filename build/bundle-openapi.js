#!/usr/bin/env node
/**
 * bundle-openapi.js - OpenAPI Schema Bundling and Merging Script
 *
 * DESCRIPTION:
 *   Bundles individual OpenAPI YAML schemas into merged JSON files and creates
 *   unified API specifications for cloud and meshery consumers. This script
 *   prepares the _openapi_build/ directory that other scripts depend on.
 *
 *   Schemas are discovered dynamically by walking the schemas/constructs directory
 *   and looking for directories containing an api.yml file (the index file for each construct).
 *
 * WHAT IT DOES:
 *   1. Discovers all schema packages by walking schemas/constructs/
 *   2. Bundles individual OpenAPI YAML schemas into resolved JSON files
 *   3. Merges eligible construct OpenAPI specs into a unified merged_openapi.yml
 *   4. Filters merged specs by x-internal tag to create cloud_openapi.yml and meshery_openapi.yml
 *
 * USAGE:
 *   node build/bundle-openapi.js
 *
 * OUTPUT:
 *   - _openapi_build/constructs/<version>/<package>/merged-openapi.json
 *   - _openapi_build/merged_openapi.yml
 *   - _openapi_build/cloud_openapi.yml
 *   - _openapi_build/meshery_openapi.yml
 */

const fs = require("fs");
const path = require("path");
const $RefParser = require("@apidevtools/json-schema-ref-parser");
const yaml = require("js-yaml");
const { execSync } = require("child_process");
const logger = require("./lib/logger");
const config = require("./lib/config");
const paths = require("./lib/paths");

function toPrefix(title) {
  return String(title || "").trim().replace(/\s+/g, "_");
}

function prefixComponentRef(ref, prefix) {
  // Match only the component root so any remaining JSON Pointer tokens stay intact.
  return typeof ref === "string"
    ? ref.replace(
        /^#\/components\/([^/]+)\/([^/]+)/,
        (_, section, name) => `#/components/${section}/${prefix}_${name}`,
      )
    : ref;
}

function prefixSecurityRequirement(requirement, prefix) {
  if (!requirement || typeof requirement !== "object" || Array.isArray(requirement)) {
    return requirement;
  }

  return Object.fromEntries(
    Object.entries(requirement).map(([name, value]) => [`${prefix}_${name}`, value]),
  );
}

function prefixTags(tags, prefix) {
  if (!Array.isArray(tags)) {
    return tags;
  }

  return tags.map((tag) => {
    if (typeof tag === "string") {
      return `${prefix}_${tag}`;
    }

    if (tag && typeof tag === "object") {
      return { ...tag, name: `${prefix}_${tag.name}` };
    }

    return tag;
  });
}

// Copies value with internal $refs prefixed. copies maps each source object to
// its copy, so a circular graph from dereferencing is copied once and keeps its
// cycle instead of recursing forever.
function prefixInternalReferences(value, prefix, copies = new Map()) {
  if (!value || typeof value !== "object") {
    return value;
  }
  if (copies.has(value)) {
    return copies.get(value);
  }

  if (Array.isArray(value)) {
    const copy = [];
    copies.set(value, copy);
    for (const item of value) {
      copy.push(prefixInternalReferences(item, prefix, copies));
    }
    return copy;
  }

  const copy = {};
  copies.set(value, copy);
  for (const [key, currentValue] of Object.entries(value)) {
    if (key === "$ref" && typeof currentValue === "string") {
      copy[key] = prefixComponentRef(currentValue, prefix);
    } else if (key === "tags") {
      copy[key] = prefixTags(currentValue, prefix);
    } else if (key === "security" && Array.isArray(currentValue)) {
      copy[key] = currentValue.map((requirement) => prefixSecurityRequirement(requirement, prefix));
    } else {
      copy[key] = prefixInternalReferences(currentValue, prefix, copies);
    }
  }
  return copy;
}

function prefixComponents(components, prefix) {
  if (!components || typeof components !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(components).map(([section, definitions]) => [
      section,
      Object.fromEntries(
        Object.entries(definitions || {}).map(([name, value]) => [`${prefix}_${name}`, value]),
      ),
    ]),
  );
}

function mergeComponentMaps(baseComponents, incomingComponents) {
  for (const [section, definitions] of Object.entries(incomingComponents || {})) {
    const currentSection = (baseComponents[section] ??= {});

    for (const [name, value] of Object.entries(definitions || {})) {
      currentSection[name] = value;
    }
  }
}

/**
 * Route ownership across construct versions.
 *
 * Every version of a construct is merged into one cloud spec, so a route that a
 * later version moves can be declared twice. The owning operation names the
 * version it replaces with the `x-supersedes` operation extension (for example
 * `x-supersedes: v1beta2`), and the merge keeps that declaration. The collision
 * resolves only when both declarations belong to the same construct (same
 * title), the owner names exactly the other's version, the superseded
 * declaration carries no `x-supersedes` (ownership does not chain), the
 * operationIds match, and the x-internal targets match as sets. Any other
 * duplicate throws.
 *
 * Route declarations resolve the same way in either merge order. Component
 * names are not versioned: two versions of one construct that define the same
 * component name (User_PreferencePayload, for example) overwrite each other in
 * merge order, and the last one merged wins. Packages merge in lexically sorted
 * directory order, which is not version order (v1beta10 sorts before v1beta2)
 * and only happens to put the newest version last in today's tree. An owned
 * operation must therefore not keep a $ref, because its body would resolve
 * through those shared names.
 * bundleSchema dereferences every version, so an owned body is inlined.
 */
const SUPERSEDES_EXTENSION = "x-supersedes";
const MERGE_ORIGIN = Symbol("mergeOrigin");

// Origin metadata lives on a non-enumerable symbol so YAML and JSON output and
// deep equality checks never see it.
function attachMergeOrigin(operation, origin) {
  if (operation && typeof operation === "object" && !Array.isArray(operation)) {
    Object.defineProperty(operation, MERGE_ORIGIN, { value: origin, configurable: true });
  }
  return operation;
}

function mergeOriginOf(operation) {
  return operation && typeof operation === "object" ? operation[MERGE_ORIGIN] : undefined;
}

// First $ref string found anywhere under value, or undefined. Dereferencing can
// leave circular object graphs, so each object is visited once.
function firstRef(value, visited = new WeakSet()) {
  if (!value || typeof value !== "object" || visited.has(value)) {
    return undefined;
  }
  visited.add(value);
  if (typeof value.$ref === "string") {
    return value.$ref;
  }
  for (const child of Object.values(value)) {
    const ref = firstRef(child, visited);
    if (ref !== undefined) {
      return ref;
    }
  }
  return undefined;
}

function sameTargets(a, b) {
  const normalize = (targets) => [...new Set(targets ?? [])].sort().join(",");
  return normalize(a) === normalize(b);
}

// Construct versions order by major, then alpha < beta < GA, then number:
// v1alpha1 < v1beta1 < v1beta2 < v1 < v2alpha1. Returns undefined for anything
// that is not a construct version.
const CONSTRUCT_VERSION = /^v(\d+)(?:(alpha|beta)(\d+))?$/;
const VERSION_STAGES = { alpha: 0, beta: 1 };

function constructVersionRank(version) {
  const match = typeof version === "string" ? CONSTRUCT_VERSION.exec(version) : null;
  if (!match) {
    return undefined;
  }
  const [, major, stage, number] = match;
  return [Number(major), stage === undefined ? 2 : VERSION_STAGES[stage], Number(number ?? 0)];
}

function isOlderVersion(candidate, version) {
  const a = constructVersionRank(candidate);
  const b = constructVersionRank(version);
  if (!a || !b) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return a[i] < b[i];
    }
  }
  return false;
}

function declareOperation(route, method, operation, origin) {
  const supersedes = operation?.[SUPERSEDES_EXTENSION];
  if (supersedes !== undefined && typeof supersedes !== "string") {
    throw new Error(`${SUPERSEDES_EXTENSION} on ${route} ${method} must be a version string`);
  }
  if (supersedes !== undefined) {
    if (!isOlderVersion(supersedes, origin.version)) {
      throw new Error(
        `${SUPERSEDES_EXTENSION} on ${route} ${method} names ${supersedes}, which is not older than ${origin.version}: an owner must name the older version it supersedes`,
      );
    }
    const ref = firstRef(operation);
    if (ref !== undefined) {
      throw new Error(
        `${SUPERSEDES_EXTENSION} on ${route} ${method} keeps a $ref (${ref}): an owned operation must be fully dereferenced, because component names are shared across versions`,
      );
    }
  }
  return attachMergeOrigin(operation, {
    prefix: origin.prefix,
    version: origin.version,
    operationId: operation?.operationId,
    supersedes,
    xInternal: operation?.["x-internal"],
  });
}

/**
 * Decide which of two declarations of one route and method keeps the route.
 * Returns "existing" or "incoming", or throws the duplicate error.
 */
function resolveRouteOwner(route, method, existing, incoming) {
  const fail = (reason) => {
    throw new Error(
      `Duplicate path operation during merge: ${route} ${method}${reason ? ` (${reason})` : ""}`,
    );
  };
  const current = mergeOriginOf(existing);
  const next = mergeOriginOf(incoming);
  if (!current || !next || current.prefix !== next.prefix || current.version === next.version) {
    fail();
  }
  if (!current.operationId || current.operationId !== next.operationId) {
    fail("operationIds differ");
  }

  const ownerOf = (owner, superseded) => {
    if (owner.supersedes !== superseded.version) {
      return false;
    }
    if (superseded.supersedes !== undefined) {
      fail(`ownership does not chain: ${superseded.version} carries ${SUPERSEDES_EXTENSION}`);
    }
    if (!sameTargets(owner.xInternal, superseded.xInternal)) {
      fail("x-internal differs between the declarations");
    }
    return true;
  };

  if (ownerOf(next, current)) {
    return "incoming";
  }
  if (ownerOf(current, next)) {
    return "existing";
  }
  if (current.supersedes !== undefined || next.supersedes !== undefined) {
    fail(`${SUPERSEDES_EXTENSION} does not name the other declaration's version`);
  }
  fail();
}

// Every (construct, route, method, version) declaration seen by the merge, kept
// on the merged spec so the owner check can run after all specs are merged.
const DECLARED_ROUTES = Symbol("declaredRoutes");

function declarationKey(prefix, route, method, version) {
  return JSON.stringify([prefix, route, method, version]);
}

function declaredRoutesOf(spec) {
  if (!Object.prototype.hasOwnProperty.call(spec, DECLARED_ROUTES)) {
    Object.defineProperty(spec, DECLARED_ROUTES, { value: new Set(), configurable: true });
  }
  return spec[DECLARED_ROUTES];
}

function mergePaths(basePaths, incomingPaths, origin, declaredRoutes) {
  for (const [route, pathItem] of Object.entries(incomingPaths || {})) {
    const currentPath = (basePaths[route] ??= {});

    for (const [method, operation] of Object.entries(pathItem || {})) {
      declaredRoutes.add(declarationKey(origin.prefix, route, method, origin.version));
      const declared = declareOperation(route, method, operation, origin);

      if (!Object.prototype.hasOwnProperty.call(currentPath, method)) {
        currentPath[method] = declared;
        continue;
      }

      if (resolveRouteOwner(route, method, currentPath[method], declared) === "incoming") {
        currentPath[method] = declared;
      }
    }
  }
}

/**
 * Fails when an owner's x-supersedes names a version that declares no such
 * route (same construct, method and path). Runs after every spec is merged, so
 * the result does not depend on merge order.
 */
function assertSupersededRoutesDeclared(baseSpec) {
  const declaredRoutes = declaredRoutesOf(baseSpec);

  for (const [route, pathItem] of Object.entries(baseSpec.paths ?? {})) {
    for (const [method, operation] of Object.entries(pathItem || {})) {
      const origin = mergeOriginOf(operation);
      if (origin?.supersedes === undefined) {
        continue;
      }
      if (!declaredRoutes.has(declarationKey(origin.prefix, route, method, origin.supersedes))) {
        throw new Error(
          `x-supersedes names no declaration: ${origin.prefix} ${origin.supersedes} declares no ${method.toUpperCase()} ${route} for the ${origin.version} owner to supersede`,
        );
      }
    }
  }
}

function mergeTags(baseTags, incomingTags) {
  const seen = new Set(baseTags.map((tag) => tag.name));

  for (const tag of incomingTags || []) {
    if (!tag?.name || seen.has(tag.name)) {
      continue;
    }

    baseTags.push(tag);
    seen.add(tag.name);
  }
}

function mergeOpenapiSpec(baseSpec, specToMerge) {
  const prefix = toPrefix(specToMerge?.info?.title);
  if (!prefix) {
    throw new Error("Cannot merge OpenAPI spec without info.title");
  }

  const origin = { prefix, version: specToMerge?.info?.version };
  const normalizedSpec = prefixInternalReferences(specToMerge, prefix);

  mergeTags(baseSpec.tags ?? (baseSpec.tags = []), normalizedSpec.tags || []);
  mergePaths(
    baseSpec.paths ?? (baseSpec.paths = {}),
    normalizedSpec.paths || {},
    origin,
    declaredRoutesOf(baseSpec),
  );
  mergeComponentMaps(
    baseSpec.components ?? (baseSpec.components = {}),
    prefixComponents(normalizedSpec.components, prefix),
  );

  return baseSpec;
}

/**
 * Merges every spec into baseSpec, then checks that each x-supersedes owner
 * names a declaration it supersedes. The check runs after all specs are merged,
 * so the order of specs does not matter.
 */
function mergeOpenapiSpecs(baseSpec, specs) {
  for (const spec of specs) {
    mergeOpenapiSpec(baseSpec, spec);
  }
  assertSupersededRoutesDeclared(baseSpec);
  return baseSpec;
}

async function dereferenceOpenapiSpec(inputPath) {
  return $RefParser.dereference(inputPath);
}

async function bundleConstructSpec(inputPath, pkg) {
  // Keep component references for controllers-config. Dereferencing its
  // shared MesheryOperatorConfig duplicates a nested model name in
  // openapi-python-client 0.29.1, which then drops both 200 responses. Other
  // constructs stay dereferenced because component names can collide across
  // construct versions during the merge.
  if (pkg?.version === "v1alpha1" && pkg?.dirName === "controllers_config") {
    return $RefParser.bundle(inputPath);
  }

  return dereferenceOpenapiSpec(inputPath);
}

/**
 * Bundle a single OpenAPI schema
 * @param {Object} pkg - Package definition
 * @returns {Promise<void>}
 */
async function bundleSchema(pkg) {
  const inputPath = paths.fromRoot(config.getInputSchemaPath(pkg));
  const outputPath = paths.fromRoot(config.getBundledOutputPath(pkg));

  // Verify input exists
  if (!paths.fileExists(inputPath)) {
    throw new Error(`Schema not found: ${inputPath}`);
  }

  // Ensure output directory exists
  paths.ensureParentDir(outputPath);

  logger.step(`Bundling: ${pkg.name} (${pkg.version})...`);

  const bundledSpec = await bundleConstructSpec(inputPath, pkg);
  fs.writeFileSync(outputPath, `${JSON.stringify(bundledSpec, null, 2)}\n`, "utf-8");

  logger.success(`Bundled: ${paths.relativePath(outputPath)}`);
}

/**
 * Merge all bundled schemas into a single OpenAPI spec
 * @returns {Promise<void>}
 */
async function mergeSchemas() {
  logger.header("🔗 Merging OpenAPI specifications...");

  const baseSpec = paths.fromRoot(config.paths.baseCloudSpec);
  const outputPath = paths.fromRoot(config.paths.mergedOpenapi);

  // Get packages to merge (dynamically discovered, excluding those in excludeFromMerge)
  const mergePackages = config.getMergePackages();

  if (mergePackages.length === 0) {
    logger.warn("No packages found to merge!");
    return;
  }

  logger.info(`Merging ${mergePackages.length} packages...`);

  // Build list of bundled specs to merge
  const specsToMerge = mergePackages.map((pkg) =>
    paths.fromRoot(config.getBundledOutputPath(pkg)),
  );

  // Verify all specs exist
  for (const spec of specsToMerge) {
    if (!paths.fileExists(spec)) {
      throw new Error(`Bundled spec not found: ${spec}. Run bundling first.`);
    }
  }

  paths.ensureParentDir(outputPath);

  const mergedSpec = yaml.load(fs.readFileSync(baseSpec, "utf-8"));

  mergeOpenapiSpecs(
    mergedSpec,
    specsToMerge.map((spec) => JSON.parse(fs.readFileSync(spec, "utf-8"))),
  );

  fs.writeFileSync(outputPath, yaml.dump(mergedSpec, { noRefs: true, lineWidth: 120 }), "utf-8");

  logger.success(`Created: ${paths.relativePath(outputPath)}`);
}

/**
 * Filter the merged OpenAPI spec by x-internal tag
 * @param {string} tag - Tag to filter by
 * @param {string} outputFile - Output filename
 * @returns {Promise<void>}
 */
async function filterByTag(tag, outputFile, baseSpec) {
  const inputPath = paths.fromRoot(config.paths.mergedOpenapi);
  const outputPath = paths.fromRoot(outputFile);
  const baseSpecPath = baseSpec ? paths.fromRoot(baseSpec) : undefined;

  // Use the existing filterOpenapiByTag.js script
  const filterScript = paths.fromRoot("build/filterOpenapiByTag.js");

  const args = ['"' + filterScript + '"', '"' + inputPath + '"', '"' + outputPath + '"', '"' + tag + '"'];
  if (baseSpecPath) {
    args.push(`"${baseSpecPath}"`);
  }

  execSync(`node ${args.join(" ")}`, {
    stdio: "inherit",
  });
}

/**
 * Main entry point
 */
async function main() {
  const startTime = Date.now();

  try {
    // Change to project root
    process.chdir(paths.getProjectRoot());

    logger.header("📦 Starting OpenAPI bundling...");

    // Discover and display packages
    const schemaPackages = config.getSchemaPackages();
    logger.info(`Discovered ${schemaPackages.length} schema packages`);

    if (schemaPackages.length === 0) {
      logger.error("No schema packages found!");
      process.exit(1);
    }

    // Bundle all schemas
    for (const pkg of schemaPackages) {
      await bundleSchema(pkg);
    }

    // Merge schemas
    await mergeSchemas();

    // Filter by tags
    logger.header("🔍 Filtering OpenAPI by x-internal tags...");

    await filterByTag("cloud", config.paths.cloudOpenapi, config.paths.baseCloudSpec);
    logger.success(`Created: ${config.paths.cloudOpenapi}`);

    await filterByTag("meshery", config.paths.mesheryOpenapi, config.paths.baseMesherySpec);
    logger.success(`Created: ${config.paths.mesheryOpenapi}`);

    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.blank();
    logger.success(`OpenAPI bundling complete! (${duration}s)`);
    logger.outputFiles([
      config.paths.mergedOpenapi,
      config.paths.cloudOpenapi,
      config.paths.mesheryOpenapi,
    ]);
  } catch (err) {
    logger.error(err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  bundleConstructSpec,
  dereferenceOpenapiSpec,
  mergeOpenapiSpec,
  mergeOpenapiSpecs,
  prefixComponentRef,
  prefixInternalReferences,
  prefixComponents,
  prefixSecurityRequirement,
  prefixTags,
  toPrefix,
};
