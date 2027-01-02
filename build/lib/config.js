/**
 * config.js - Shared Configuration for Build Scripts
 *
 * Dynamically discovers schema packages by walking the schemas/constructs directory.
 * Looks for directories containing an api.yml file (the index file for each construct).
 *
 * The api.yml file serves as the index for each construct:
 * - References all subschemas via $ref
 * - Defines all API endpoints for the construct
 * - Acts as the entry point for code generation tools
 *
 * Special cases and merge configuration can be defined in the overrides section.
 */

const fs = require("fs");
const path = require("path");

/**
 * Build paths configuration
 */
const paths = {
  // Root directories (relative to project root)
  schemasDir: "schemas/constructs",
  buildDir: "_openapi_build",
  modelsDir: "models",
  typescriptDir: "typescript/generated",
  pythonDir: "python/generated",
  rustDir: "rust",
  rustGenDir: "build/rust-gen",
  rustToolchainFile: "rust-toolchain.toml",

  // Build config files
  openapiConfig: "build/openapi.config.yml",
  baseCloudSpec: "schemas/base_cloud.yml",
  baseMesherySpec: "schemas/base_meshery.yml",

  // Output files
  mergedOpenapi: "_openapi_build/merged_openapi.yml",
  cloudOpenapi: "_openapi_build/cloud_openapi.yml",
  mesheryOpenapi: "_openapi_build/meshery_openapi.yml",

  // RTK config files
  cloudRtkConfig: "typescript/rtk/cloud-rtk-config.ts",
  mesheryRtkConfig: "typescript/rtk/meshery-rtk-config.ts",
};

/**
 * Merged construct filename (must be JSON for RTK query generation)
 */
const mergedConstructFilename = "merged-openapi.json";

/**
 * Python client generation settings (issue #1240).
 *
 * The generator and its ruff post-processor are pinned to exact versions
 * so committed output reproduces byte-for-byte (cf. #1194 for the
 * oapi-codegen pin lesson). The single source of truth for the pins is
 * this object: both build/generate-python.js and the CI install steps
 * read it.
 */
const python = {
  generatorPackage: "openapi-python-client",
  generatorVersion: "0.29.1",
  // ruff runs the generator's post-processing (fix + format), so its
  // version shapes the emitted code; verified paired with 0.29.1.
  ruffVersion: "0.17.0",
  // Phase 1 pilot scope, as "version/dirName" keys. v1beta2/key is the
  // current canonical-casing key construct; v1beta1/key is x-deprecated
  // (excluded from the merged bundles) so it is not piloted.
  // Phase 2 expands generation to the full cloud/meshery bundles.
  pilotPackages: ["v1beta2/key"],
  // Distribution identity for python/generated/pyproject.toml.
  distName: "meshery-schemas",
  packageName: "meshery_schemas",
  // Generator warnings that are explicitly accepted. Empty during the
  // pilot: the key construct generates warning-free. Entries are
  // normalized warning lines (see normalizePythonWarning in
  // build/generate-python.js); generation fails on any warning that is
  // not listed here.
  warningAllowlist: [],
};

/**
 * Rust client generation settings (pilot, mirrors the Python pilot above).
 *
 * The models and client come from progenitor (Oxide), run as a library by
 * the thin glue crate in build/rust-gen/ because the cargo-progenitor
 * binary formats with nightly-only rustfmt options. The generator pin lives
 * in build/rust-gen/Cargo.toml (`=` requirement) and its Cargo.lock; this
 * object restates it so build/generate-rust.js and
 * tests/generate-rust.test.js can refuse any other version. The Rust
 * toolchain (which also provides the rustfmt that shapes the output) is
 * pinned in rust-toolchain.toml at the repository root.
 */
const rust = {
  generatorCrate: "progenitor",
  generatorVersion: "0.17.0",
  // progenitor GenerationSettings, as cargo-progenitor names them.
  interface: "positional",
  tags: "merged",
  // Pilot scope, as "version/dirName" keys: the same constructs the Python
  // pilot covers (config.python.pilotPackages). Widen both together.
  pilotPackages: ["v1beta2/key"],
  // Crate identity for rust/Cargo.toml (crates.io name and Rust lib name).
  crateName: "meshery-schemas",
  libName: "meshery_schemas",
};

/**
 * OpenAPI compatibility report settings (build/openapi-compat-report.js).
 *
 * oasdiff is installed with `go install <module>@<version>`, so this exact version is
 * the pin: it is not a go.mod dependency, which keeps its kin-openapi
 * requirement from moving the version the schema validator builds against.
 * A new oasdiff release can add or reclassify breaking-change rules, so
 * bump it deliberately and rerun `make test-openapi-compat`.
 */
const openapiCompat = {
  module: "github.com/oasdiff/oasdiff",
  version: "v1.46.0",
};

/**
 * oapi-codegen, the Go model generator (build/generate-golang.js).
 *
 * The committed models in models/ are this version's output, so it is the
 * pin for every run: build/generate-golang.js refuses any other version, and
 * the Makefile and the CI install steps read this object for the version they
 * install. A new release can change the emitted code and the
 * oapi-codegen/runtime version it needs, so bump it deliberately together
 * with go.mod and a full regeneration.
 */
const oapiCodegen = {
  module: "github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen",
  version: "v2.5.1",
};

/**
 * Package name overrides
 * Maps directory name to a different package name for Go code generation
 * Key: "version/dirname", Value: package name
 */
const packageNameOverrides = {
  "v1beta1/design": "pattern",
  // A Go package named `error` would shadow the predeclared `error` type in
  // every file that imports it, so the error construct's Go models live in
  // models/v1beta3/errorcode.
  "v1beta3/error": "errorcode",
};

/**
 * Packages to EXCLUDE from processing
 * These directories will be skipped even if they contain api.yml
 */
const excludePackages = [
  // Deprecated v1beta1/relationship has circular $ref aliases in api.yml.
  // Use v1alpha3 Go models instead.
  "v1beta1/relationship",
];

/**
 * Packages to EXCLUDE from Go code generation only.
 * These are still discovered and available for bundling/$ref resolution,
 * but oapi-codegen is not run on them.
 */
const excludeFromGoGeneration = [
  // Core is a bundled base schema. The unversioned models/core Go package
  // is generated from v1alpha1/core and retained for the snake_case
  // v1beta1 alias wire form.
  // v1beta2/core now generates its own Go package at models/v1beta2/core/
  // with canonical camelCase JSON tags.
  "v1beta1/core",
  // v1beta2/catalog: excluded from Go generation. Catalog Go models
  // exist at models/v1alpha2/catalog (original) and models/v1beta1/catalog
  // (promoted). The GO_IMPORT_OVERRIDES in generate-golang.js routes
  // v1beta2/catalog imports to models/v1alpha2/catalog.
  "v1beta2/catalog",
  // v1beta1/registry: API-surface construct for Meshery Server's
  // /api/registry routes. Meshery Server keeps local Go response
  // envelopes during the /api/meshmodels deprecation window (they emit
  // legacy snake_case pagination keys alongside the canonical camelCase
  // ones), so no Go models are generated yet. Remove this exclusion when
  // the server adopts the schemas envelopes after the legacy keys drop.
  "v1beta1/registry",
];

/**
 * Packages to EXCLUDE from the merged OpenAPI spec
 * These will still be processed for Go generation but not included in the merge
 */
/**
 * Static exclusions: non-API base schemas that should never appear in the
 * merged OpenAPI spec regardless of version.
 */
const excludeFromMergeStatic = new Set([
  "v1alpha1/core",
  "v1alpha1/capability",
  "v1alpha1/model_source",
  "v1beta1/core",
  "v1beta1/capability",
  "v1beta1/selector",
  "v1beta2/core",
  "v1beta2/selector",
]);

/**
 * Dynamic exclusion: constructs marked x-deprecated: true in their api.yml
 * are excluded from the merged spec (their v1beta2 replacement takes
 * precedence). This is computed at discovery time, not hardcoded.
 */
function isDeprecatedPackage(pkg) {
  const projectRoot = getProjectRoot();
  const apiPath = path.join(projectRoot, pkg.openapiPath);
  try {
    const yaml = require("js-yaml");
    const doc = yaml.load(fs.readFileSync(apiPath, "utf-8"));
    return doc?.info?.["x-deprecated"] === true;
  } catch {
    return false;
  }
}

// Legacy compat — getMergePackages uses this for static exclusions.
const excludeFromMerge = [...excludeFromMergeStatic];

/**
 * Get the project root directory
 * @returns {string} Absolute path to project root
 */
function getProjectRoot() {
  return path.resolve(__dirname, "../..");
}

/**
 * Discover all schema packages by walking the schemas directory
 * Looks for directories containing an api.yml file (the construct index file)
 *
 * @returns {Array<{name: string, version: string, dirName: string, openapiPath: string}>}
 */
function discoverSchemaPackages() {
  const projectRoot = getProjectRoot();
  const schemasRoot = path.join(projectRoot, paths.schemasDir);
  const packages = [];

  if (!fs.existsSync(schemasRoot)) {
    console.warn(`Schemas directory not found: ${schemasRoot}`);
    return packages;
  }

  // Get all version directories (sorted for deterministic discovery order)
  const versionDirs = fs.readdirSync(schemasRoot).filter((item) => {
    const itemPath = path.join(schemasRoot, item);
    return fs.statSync(itemPath).isDirectory();
  }).sort();

  for (const version of versionDirs) {
    const versionPath = path.join(schemasRoot, version);
    const packageDirs = fs.readdirSync(versionPath).filter((item) => {
      const itemPath = path.join(versionPath, item);
      return fs.statSync(itemPath).isDirectory();
    }).sort();

    for (const dirName of packageDirs) {
      const openapiPath = path.join(versionPath, dirName, "api.yml");
      const packageKey = `${version}/${dirName}`;

      // Skip excluded packages
      if (excludePackages.includes(packageKey)) {
        continue;
      }

      // Check if api.yml exists (the construct index file)
      if (fs.existsSync(openapiPath)) {
        // Get package name (use override if exists, otherwise use directory name)
        const packageName = packageNameOverrides[packageKey] || dirName;

        packages.push({
          name: packageName,
          version: version,
          dirName: dirName,
          openapiPath: path.relative(projectRoot, openapiPath),
        });
      }
    }
  }

  return packages;
}

/**
 * Get all schema packages (cached)
 * @returns {Array<{name: string, version: string, dirName: string, openapiPath: string}>}
 */
let _cachedPackages = null;
function getSchemaPackages() {
  if (_cachedPackages === null) {
    _cachedPackages = discoverSchemaPackages();
  }
  return _cachedPackages;
}

/**
 * Get packages that should be included in the merged OpenAPI spec
 * @returns {Array<{name: string, version: string, dirName: string, openapiPath: string}>}
 */
function getMergePackages() {
  return getSchemaPackages().filter((pkg) => {
    const packageKey = `${pkg.version}/${pkg.dirName}`;
    // Static exclusions: non-API base schemas
    if (excludeFromMergeStatic.has(packageKey)) return false;
    // Dynamic exclusion: deprecated constructs (x-deprecated: true)
    if (isDeprecatedPackage(pkg)) return false;
    return true;
  });
}

/**
 * Get the input schema path for a package
 * @param {Object} pkg - Package definition
 * @returns {string} Path to input schema (relative to project root)
 */
function getInputSchemaPath(pkg) {
  return pkg.openapiPath;
}

/**
 * Get the bundled output path for a package
 * @param {Object} pkg - Package definition
 * @returns {string} Path to bundled output (relative to project root)
 */
function getBundledOutputPath(pkg) {
  return `${paths.buildDir}/constructs/${pkg.version}/${pkg.name}/${mergedConstructFilename}`;
}

/**
 * Get the Go output path for a package
 * @param {Object} pkg - Package definition
 * @returns {string} Path to Go output file (relative to project root)
 */
/**
 * Go output path overrides for packages where the Go models should be
 * generated at a different location than the default version-scoped path.
 */
const goOutputPathOverrides = {
  // Core types are unversioned — generated to models/core/ alongside
  // manual utility types (Map, NullTime, MapObject, helpers).
  "v1alpha1/core": "models/core/core.go",
};

function getGoOutputPath(pkg) {
  const key = `${pkg.version}/${pkg.dirName}`;
  return goOutputPathOverrides[key] || `${paths.modelsDir}/${pkg.version}/${pkg.name}/${pkg.name}.go`;
}

/**
 * Output keys ("version/packageName") for every construct directory that
 * still has an api.yml, INCLUDING packages in excludePackages. A generated
 * output directory whose key is absent belongs to a construct that has been
 * removed. Excluded packages keep their output (it is published and may be
 * consumed), so they must not count as removed.
 *
 * @param {string} [projectRoot] - Root to scan (defaults to this checkout)
 * @returns {Set<string>}
 */
function getConstructOutputKeys(projectRoot = getProjectRoot()) {
  const schemasRoot = path.join(projectRoot, paths.schemasDir);
  const keys = new Set();
  if (!fs.existsSync(schemasRoot)) return keys;

  for (const version of fs.readdirSync(schemasRoot)) {
    const versionPath = path.join(schemasRoot, version);
    if (!fs.statSync(versionPath).isDirectory()) continue;
    for (const dirName of fs.readdirSync(versionPath)) {
      if (!fs.existsSync(path.join(versionPath, dirName, "api.yml"))) continue;
      const packageKey = `${version}/${dirName}`;
      keys.add(`${version}/${packageNameOverrides[packageKey] || dirName}`);
    }
  }
  return keys;
}

/**
 * Clear the cached packages (useful for testing)
 */
function clearCache() {
  _cachedPackages = null;
}

/**
 * Print discovered packages (for debugging)
 */
function printDiscoveredPackages() {
  const packages = getSchemaPackages();
  console.log(`\nDiscovered ${packages.length} schema packages:\n`);
  for (const pkg of packages) {
    const overridden = pkg.name !== pkg.dirName ? ` (from ${pkg.dirName})` : "";
    console.log(`  - ${pkg.version}/${pkg.name}${overridden}`);
  }
  console.log("");
}

module.exports = {
  paths,
  mergedConstructFilename,
  python,
  rust,
  openapiCompat,
  oapiCodegen,
  packageNameOverrides,
  excludePackages,
  excludeFromMerge,
  excludeFromGoGeneration,
  getProjectRoot,
  discoverSchemaPackages,
  getSchemaPackages,
  getMergePackages,
  getInputSchemaPath,
  getBundledOutputPath,
  getGoOutputPath,
  getConstructOutputKeys,
  clearCache,
  printDiscoveredPackages,
};
