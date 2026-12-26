#!/usr/bin/env node
/**
 * generate-typescript.js - TypeScript Type Definition Generator
 *
 * DESCRIPTION:
 *   Generates TypeScript type definitions from each construct's api.yml,
 *   read in memory by the bundler's own bundleConstructSpec (dereferenced,
 *   except v1alpha1/controllers_config, which keeps its component
 *   references), and the
 *   *Schema.ts JSON exports from the bundled specs bundle-openapi.js writes to
 *   _openapi_build/. Editing a file under _openapi_build/ changes the JSON
 *   export only, never the types.
 *
 *   Schemas are discovered dynamically by walking the schemas/constructs directory
 *   and looking for directories containing an api.yml file (the index file for each construct).
 *
 * WHAT IT DOES:
 *   1. Discovers all schema packages from schemas/constructs/
 *   2. Generates TypeScript type definitions using openapi-typescript, keeping
 *      a defaulted property optional in every schema a request body uses
 *      (see build/lib/request-defaults.js)
 *   3. Generates raw JSON schema exports for each construct from
 *      _openapi_build/constructs/
 *   4. Outputs files to typescript/<version>/<package>/
 *
 * USAGE:
 *   node build/generate-typescript.js
 *
 * PREREQUISITES:
 *   Run bundle-openapi.js first to generate the bundled OpenAPI specs the
 *   JSON schema exports read:
 *   node build/bundle-openapi.js
 *
 * DEPENDENCIES:
 *   - openapi-typescript (devDependency; its Node API, for the transformProperty hook)
 *
 * OUTPUT:
 *   - typescript/<version>/<package>/<Package>.ts - TypeScript type definitions
 *   - typescript/<version>/<package>/<Package>.json - Raw JSON schema
 */

const fs = require("fs");
const { pathToFileURL } = require("node:url");
const logger = require("./lib/logger");
const config = require("./lib/config");
const paths = require("./lib/paths");
const generatedOutputs = require("./lib/generated-outputs");
const { bundleConstructSpec } = require("./bundle-openapi");
const { markRequestDefaults, optionalRequestDefault } = require("./lib/request-defaults");

/**
 * Convert string to PascalCase
 * @param {string} str - String to convert
 * @returns {string} PascalCase string
 */
function toPascalCase(str) {
  return str
    .replace(/[-_](.)/g, (_, group1) => group1.toUpperCase())
    .replace(/^(.)/, (m) => m.toUpperCase());
}

/**
 * Get the TypeScript output path for a package
 * @param {Object} pkg - Package definition
 * @returns {string} Path to TypeScript output file (relative to project root)
 */
function getTypescriptOutputPath(pkg) {
  const pascalName = toPascalCase(pkg.name);
  return `${config.paths.typescriptDir}/${pkg.version}/${pkg.name}/${pascalName}.ts`;
}

/**
 * Get the JSON schema output path for a package
 * @param {Object} pkg - Package definition
 * @returns {string} Path to JSON output file (relative to project root)
 */
function getJsonOutputPath(pkg) {
  const pascalName = toPascalCase(pkg.name);
  return `${config.paths.typescriptDir}/${pkg.version}/${pkg.name}/${pascalName}Schema.ts`;
}

/**
 * Render a package's TypeScript type definitions.
 *
 * Types come from the same in-memory dereference the bundler writes to
 * _openapi_build/, because only the in-memory result still knows, by object
 * identity, which component schemas a request body uses.
 *
 * @param {Object} pkg - Package definition
 * @returns {Promise<{source: string, marked: string[]}>} the file contents, and
 *   each defaulted request property made optional
 */
async function renderTypescriptTypes(pkg) {
  const { default: openapiTS, astToString, COMMENT_HEADER } = await import("openapi-typescript");
  const spec = await bundleConstructSpec(paths.fromRoot(config.getInputSchemaPath(pkg)), pkg);
  const { spec: typesSpec, marked } = markRequestDefaults(spec);
  const ast = await openapiTS(typesSpec, {
    // A literal percent in the checkout path is not a URL escape.
    cwd: pathToFileURL(process.cwd() + "/"),
    transformProperty: optionalRequestDefault,
  });
  return { source: `${COMMENT_HEADER}${astToString(ast)}`, marked };
}

/**
 * Generate TypeScript types for a single package
 * @param {Object} pkg - Package definition
 * @returns {Promise<void>}
 */
async function generateTypescriptTypes(pkg) {
  const inputPath = paths.fromRoot(config.getBundledOutputPath(pkg));
  const tsOutputPath = paths.fromRoot(getTypescriptOutputPath(pkg));
  const jsonOutputPath = paths.fromRoot(getJsonOutputPath(pkg));

  // Verify input exists
  if (!paths.fileExists(inputPath)) {
    logger.warn(`Bundled schema not found: ${inputPath}, skipping ${pkg.name}`);
    return;
  }

  // Ensure output directory exists
  paths.ensureParentDir(tsOutputPath);

  logger.step(`Generating TypeScript types: ${pkg.name} (${pkg.version})...`);

  // A failure stops the build: a construct left with its previous types would
  // publish stale declarations under a passing build.
  try {
    const { source, marked } = await renderTypescriptTypes(pkg);
    fs.writeFileSync(tsOutputPath, source, "utf-8");

    logger.success(`Generated: ${paths.relativePath(tsOutputPath)}`);
    if (marked.length) {
      logger.debug(`Optional defaulted request properties: ${marked.join(", ")}`);
    }
  } catch (err) {
    throw new Error(`Failed to generate TypeScript types for ${pkg.name} (${pkg.version}): ${err.message}`, {
      cause: err,
    });
  }

  // Generate the JSON schema as a TypeScript const export
  try {
    const jsonContent = fs.readFileSync(inputPath, "utf-8").trim();
    const pascalName = toPascalCase(pkg.name);
    const tsContent =
      `/**\n` +
      ` * This file was automatically generated from OpenAPI schema.\n` +
      ` * Do not manually modify this file.\n` +
      ` */\n\n` +
      `const ${pascalName}Schema: Record<string, unknown> = ` +
      jsonContent +
      `;\n\nexport default ${pascalName}Schema;\n`;
    fs.writeFileSync(jsonOutputPath, tsContent, "utf-8");
    logger.success(`Generated: ${jsonOutputPath}`);
  } catch (err) {
    throw new Error(`Failed to write the JSON schema export for ${pkg.name} (${pkg.version}): ${err.message}`, {
      cause: err,
    });
  }
}

/**
 * Check prerequisites
 */
function checkPrerequisites() {
  // Check for _openapi_build directory
  const buildDir = paths.fromRoot(config.paths.buildDir);
  if (!paths.dirExists(buildDir)) {
    logger.error("_openapi_build/ directory not found.");
    logger.info("Run 'node build/bundle-openapi.js' first.");
    process.exit(1);
  }
}

/**
 * Main entry point
 */
async function main() {
  const startTime = Date.now();

  try {
    // Change to project root
    process.chdir(paths.getProjectRoot());

    logger.header("📝 Starting TypeScript code generation...");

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
    let schemaPackages = config.getSchemaPackages();
    if (packageFilter) {
      schemaPackages = schemaPackages.filter(
        (pkg) =>
          packageFilter.has(pkg.name) ||
          packageFilter.has(pkg.dirName) ||
          packageFilter.has(`${pkg.version}/${pkg.dirName}`),
      );
    }
    logger.info(`Discovered ${schemaPackages.length} schema packages`);

    if (schemaPackages.length === 0) {
      logger.error("No schema packages found!");
      process.exit(1);
    }

    // Generate TypeScript types for all packages
    for (const pkg of schemaPackages) {
      await generateTypescriptTypes(pkg);
    }

    if (!packageFilter) {
      for (const dir of generatedOutputs.pruneOrphanedTypescriptOutputs(paths.getProjectRoot())) {
        logger.info(`Removed output of removed construct: ${dir}`);
      }
    }

    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.blank();
    logger.success(`TypeScript code generation complete! (${duration}s)`);
    logger.outputFiles([
      "typescript/<version>/<package>/<Package>.ts",
      "typescript/<version>/<package>/<Package>.json",
    ]);
  } catch (err) {
    logger.error(err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { renderTypescriptTypes };
