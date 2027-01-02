# Building Meshery Schemas

This directory contains build scripts and configuration files for generating code from Meshery schemas. The build system generates Go structs, TypeScript types, and RTK Query API clients from OpenAPI and JSON Schema definitions.

All build scripts are written in JavaScript (Node.js) for consistency, cross-platform compatibility, and easier code sharing.

## Quick Start

```bash
# From the repository root
make setup    # Install dependencies
make build    # Generate all code (Go, TypeScript, RTK Query clients)
```

Or using npm scripts:

```bash
npm install
npm run build:all
```

## Build Pipeline

The full pipeline runs the Go schema validator first, then the code-generation stages:

```
┌─────────────────────┐
│ validate-schemas    │  go run ./cmd/validate-schemas
│ (Go validator)      │  Enforces dual-schema, casing, contract rules
└─────────────────────┘
         │
         ▼
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│  bundle-openapi.js  │────▶│  generate-golang.js │     │   generate-rtk.js   │
│                     │     │                     │     │                     │
│  Bundles & merges   │     │  Generates Go       │     │  Generates RTK      │
│  OpenAPI specs      │     │  structs            │     │  Query clients      │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘
         │                           │                            │
         │                           ▼                            │
         │                  ┌─────────────────────┐               │
         │                  │ generate-typescript │               │
         │                  │                     │               │
         │                  │ Generates TS types  │               │
         │                  │ & schema exports    │               │
         │                  └─────────────────────┘               │
         │                           │                            │
         ▼                           ▼                            │
┌─────────────────────────────────────────────────────────────────┘
│  _openapi_build/
│  ├── constructs/<version>/<package>/merged-openapi.json
│  ├── merged_openapi.yml
│  ├── cloud_openapi.yml
│  └── meshery_openapi.yml
│
│  typescript/generated/
│  ├── <version>/<package>/<Package>.d.ts      (type definitions)
│  └── <version>/<package>/<Package>Schema.ts  (schema as JS object)
│
│  dist/  (after npm run build / tsup)
│  ├── index.js, index.d.ts
│  ├── cloudApi.js, mesheryApi.js
│  └── generated/<version>/<package>/<Package>Schema.js
└──────────────────────────────────────────────────────────────────
```

## Build Scripts Overview

| Script | Purpose | Depends On |
|--------|---------|------------|
| `cmd/validate-schemas` (Go) | Validates schemas against dual-schema, casing, and contract rules | - |
| `bundle-openapi.js` | Bundles and merges OpenAPI specs | - |
| `generate-golang.js` | Generates Go structs from OpenAPI | `bundle-openapi.js` |
| `generate-rtk.js` | Generates RTK Query clients | `bundle-openapi.js` |
| `generate-typescript.js` | Generates TypeScript types and schema exports | `bundle-openapi.js` |
| `openapi-compat-report.js` | Reports breaking changes in the Meshery OpenAPI bundle against a base revision (advisory); see [`docs/schema-tooling.md`](../docs/schema-tooling.md#openapi-compatibility-report) | `bundle-openapi.js` |
| `check-dependents-go-version.js` | Fails when `go.mod`'s go line is newer than the Go a release's bump jobs run for meshery and meshkit; see [`docs/schema-tooling.md`](../docs/schema-tooling.md#go-version-the-go-line-and-the-toolchain-line) | - |
| `index.js` | CLI entry point for running build scripts | - |

## TypeScript Build with tsup

After generating TypeScript files, the project uses `tsup` to build the final distribution:

```bash
npm run build  # Runs tsup to build dist/
```

The `tsup.config.ts` automatically discovers all `*Schema.ts` files under `typescript/generated/`
and creates individual entry points for each, allowing consumers to import schemas directly:

```typescript
// Import from main index
import { v1beta1, ModelDefinitionV1Beta1OpenApiSchema } from "@meshery/schemas";

// Or import individual schemas directly
import ModelSchema from "@meshery/schemas/dist/constructs/v1beta1/model/ModelSchema";
```

### Supporting Scripts

| Script | Purpose |
|--------|---------|
| `convert-openapi-yml-to-json.js` | Converts OpenAPI YAML to TypeScript JSON |
| `filterOpenapiByTag.js` | Filters OpenAPI specs by x-internal tag |
| `latest_release.sh` | Gets git version/release info (shell) |
| `no-mistakes.js` | Runs `no-mistakes` with its pushes and reads pinned to the current worktree's own gate; see [`docs/schema-tooling.md`](../docs/schema-tooling.md#running-no-mistakes-from-a-worktree) |

## Shared Libraries

All build scripts share common utilities located in `build/lib/`:

| Library | Purpose |
|---------|---------|
| `logger.js` | Colored console output and logging |
| `config.js` | Dynamic schema discovery and path configuration |
| `exec.js` | Command execution utilities |
| `gofmt.js` | Runs `gofmt -w` on emitted Go files; every Go emitter must use it |
| `oapi-codegen.js` | Finds oapi-codegen (PATH first, then the `go install` directory) and refuses any version but the `oapiCodegen` pin in `config.js` |
| `paths.js` | Path resolution and file operations |

## Dynamic Schema Discovery

Schemas are discovered automatically by walking the `schemas/constructs/` directory and looking for subdirectories containing an `api.yml` file. This eliminates the need to manually maintain a list of packages.

**How it works:**
1. Scans `schemas/constructs/<version>/<package>/` directories
2. Includes any directory containing an `api.yml` file
3. Uses directory name as package name (with configurable overrides)
4. Filters out excluded packages from merge operations

**Understanding `api.yml`:**

The `api.yml` file serves as the **index file** for each construct. It:
- References all subschemas for the construct (via `$ref`)
- Defines all API endpoints/operations for the construct (CRUD and custom actions)
- Acts as the entry point for code generation tools

Other YAML files in the same directory (e.g., `model.yaml`, `component.yaml`) can house individual subschemas that are referenced by `api.yml`.

**Configuration in `lib/config.js`:**

```javascript
// Package name overrides (directory name → Go package name)
const packageNameOverrides = {
  "v1beta1/design": "pattern",  // design/ folder generates "pattern" package
};

// Packages to skip entirely
const excludePackages = [];

// Packages to exclude from merged OpenAPI spec (but still generate Go code)
const excludeFromMerge = [
  "v1alpha1/core",
  "v1alpha1/capability",
];
```

**Adding a new schema:**
1. Create a new directory: `schemas/constructs/<version>/<package>/`
2. Add an `api.yml` file (the index file for this construct)
3. Optionally add additional `*.yaml` files for subschemas referenced by `api.yml`
4. Run `make build` - it will be automatically discovered!

## Script Details

### bundle-openapi.js

**OpenAPI Schema Bundling and Merging Script**

Prepares the `_openapi_build/` directory that other scripts depend on.

**What it does:**
1. Bundles individual OpenAPI YAML schemas into dereferenced JSON files
2. Merges all construct OpenAPI specs into a unified `merged_openapi.yml`
3. Filters merged specs by `x-internal` tag to create `cloud_openapi.yml` and `meshery_openapi.yml`

**Usage:**
```bash
node build/bundle-openapi.js
# or
npm run build:bundle
# or
make bundle-openapi
```

**Output:**
- `_openapi_build/constructs/<version>/<package>/merged-openapi.json`
- `_openapi_build/merged_openapi.yml`
- `_openapi_build/cloud_openapi.yml`
- `_openapi_build/meshery_openapi.yml`

---

### generate-golang.js

**Go Code Generation Script**

Generates Go structs from the bundled OpenAPI specifications.

**What it does:**
1. Reads bundled OpenAPI JSON files from `_openapi_build/constructs/`, after
   checking that the oapi-codegen it found is the version pinned as
   `oapiCodegen` in `lib/config.js` (the one CI uses); any other version stops
   the run before a model is written, since it would regenerate every model
   differently. It looks on `PATH` first, then in the `go install` directory
   (`GOBIN`, else `$GOPATH/bin`, else `~/go/bin`)
2. Generates Go structs with JSON and YAML struct tags using `oapi-codegen`.
   An `AdditionalProperties` map is tagged `yaml:",inline"` and its struct gets
   a `MarshalYAML`, so YAML keeps undeclared keys as the generated JSON methods
   do (see [`additionalProperties` in JSON and YAML](../docs/schema-authoring-reference.md#additionalproperties-in-json-and-yaml))
3. Names the Go alias of every parameter that `$ref`s another package after the
   construct's own parameter: `pagesize` from `core` is `Pagesize`, not
   `CorePagesize`. Only that package's alias is renamed, so a construct's own
   `FeedPagesize` stays as it is. A shared parameter with no generated alias
   fails the run
4. Outputs Go files to `models/<version>/<package>/`
5. Runs `gofmt -w` (via `lib/gofmt.js`) on every file it emits, as the final
   step, so generated Go is gofmt-clean as generated

**Usage:**
```bash
node build/generate-golang.js
# or
npm run build:golang
# or
make generate-golang  # Auto-runs bundle-openapi first
```

**Output:**
- `models/<version>/<package>/<package>.go`

**Prerequisites:**
- Requires `_openapi_build/` directory (run `bundle-openapi.js` first)
- Requires `oapi-codegen` Go tool
- Requires `gofmt` (ships with the Go toolchain)

---

### generate-rtk.js

**RTK Query Client Generation Script**

Generates RTK Query API clients for TypeScript/React applications.

**What it does:**
1. Reads RTK Query configuration files from `typescript/rtk/`
2. Generates type-safe API hooks from filtered OpenAPI specs
3. Outputs TypeScript files for both cloud and meshery APIs

**Usage:**
```bash
node build/generate-rtk.js
# or
npm run build:rtk
# or
make generate-rtk  # Auto-runs bundle-openapi first
```

**Configuration:**
- `typescript/rtk/cloud-rtk-config.ts`
- `typescript/rtk/meshery-rtk-config.ts`

**Output:**
- `typescript/rtk/cloudApi.ts`
- `typescript/rtk/mesheryApi.ts`

**Prerequisites:**
- Requires `_openapi_build/` directory (run `bundle-openapi.js` first)

---

### generate-typescript.js

**TypeScript Type Definition Generator**

Generates TypeScript type definitions and schema exports. The type definitions come from each
construct's `api.yml`, read in memory by the bundler's own `bundleConstructSpec`, and
`openapi-typescript` turns them into `.d.ts` files. `bundleConstructSpec` dereferences every
construct except `v1alpha1/controllers_config`, which keeps its `#/components` references, so
its types refer to named components instead of inlining them. The `*Schema.ts` files export the bundled
spec from `_openapi_build/constructs/` as a const JavaScript object for runtime use. Editing a
file under `_openapi_build/` changes that export only, never the types.

It calls openapi-typescript's Node API (the pinned devDependency) rather than its CLI, so
that a `transformProperty` hook can keep a defaulted property optional in every component
schema a request body uses: a client may leave it out of a write, while a response still
carries it. `lib/request-defaults.js` decides which properties those are; see
[Defaults and optional fields in the generated TypeScript](../docs/schema-authoring-reference.md#defaults-and-optional-fields-in-the-generated-typescript).
A construct whose types fail to generate stops the build.

Schemas are discovered dynamically by walking the `schemas/constructs/` directory and looking
for directories containing an `api.yml` file.

**Usage:**
```bash
node build/generate-typescript.js
# or
npm run generate:types
# or
make generate-ts
```

**Prerequisites:**
- Requires `_openapi_build/` directory for the `*Schema.ts` exports (run `bundle-openapi.js` first)
- `npm install` (for `openapi-typescript`)

**Output:**
- `typescript/generated/<version>/<package>/<Package>.d.ts` - TypeScript type definitions
- `typescript/generated/<version>/<package>/<Package>Schema.ts` - OpenAPI schema as const JS object

**Schema Export Format:**

Each `*Schema.ts` file exports the schema as a const object:

```typescript
/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ModelSchema = {
  "openapi": "3.0.0",
  // ... schema content
} as const;

export default ModelSchema;
```

---

### index.js

**CLI Entry Point**

Unified CLI for running build scripts with dependency resolution.

**Usage:**
```bash
node build/index.js <command>
```

**Commands:**
- `bundle` - Bundle and merge OpenAPI specifications
- `golang` - Generate Go structs (auto-runs bundle)
- `rtk` - Generate RTK Query clients (auto-runs bundle)
- `types` - Generate TypeScript type definitions
- `all` - Run full build pipeline
- `help` - Show help message

**Examples:**
```bash
node build/index.js bundle
node build/index.js golang
node build/index.js all
npm run build:all
```

---

## Configuration Files

### lib/config.js

Central configuration for all schema packages. Edit this file to:
- Add or remove schema packages
- Change package versions
- Modify build paths

### openapi.config.yml

Primary oapi-codegen configuration for Go code generation.

### oapi-codegen-config.yml

⚠️ **Legacy/Example** - Not used by automated builds. Kept for reference.

---

## Dependencies

### Node.js Packages

Install via `npm install`:
- `@apidevtools/json-schema-ref-parser` - $ref resolution
- `js-yaml` - YAML parsing
- `lodash.merge` - Deep object merging
- `openapi-typescript` - OpenAPI to TypeScript (Node API, used by `generate-typescript.js`)

### CLI Tools (via npx)

- `@rtk-query/codegen-openapi` - RTK Query client generation
- `json2ts` - JSON Schema to TypeScript

### Go Tools

```bash
go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.5.1
```

This is the version pinned as `oapiCodegen` in `lib/config.js`, which the Makefile and CI read; `generate-golang.js` refuses any other. `make dep-check` installs it when no oapi-codegen is on `PATH`, and warns without replacing a copy of another version.

`openapi-compat-report.js` installs [oasdiff](https://github.com/oasdiff/oasdiff) into a temporary folder with `go install` at the version pinned as `openapiCompat` in `lib/config.js`; it needs Go on the `PATH` and no install step of your own.

---

## Make Targets

| Target | Description |
|--------|-------------|
| `make build` | Run full build pipeline (validate → bundle → generate → test) |
| `make validate-schemas` | Run the Go schema validator |
| `make bundle-openapi` | Bundle and merge OpenAPI specs |
| `make openapi-compat-report BASE_REF=origin/master` | Report breaking changes in the Meshery OpenAPI bundle against a base revision (advisory; auto-runs bundle) |
| `make test-openapi-compat` | Run the `openapi-compat-report.js` regression tests (needs Go) |
| `make generate-golang` | Generate Go code (auto-runs bundle, then `test-gofmt` and `test-generate-golang`) |
| `make test-gofmt` | Run the `lib/gofmt.js` regression tests |
| `make test-generate-golang` | Run the Go generator regression tests |
| `make test-no-mistakes-worktree` | Run the `no-mistakes.js` tests |
| `make check-dependents-go-version` | Compare `go.mod`'s go line with the dependents' go.mod files the release bump jobs use (reads them from GitHub) |
| `make generate-rtk` | Generate RTK Query clients (auto-runs bundle) |
| `make generate-ts` | Generate TypeScript types and schema exports |
| `make setup` | Install all dependencies |

## NPM Scripts

| Script | Description |
|--------|-------------|
| `npm run build:all` | Run full build pipeline (validate → bundle → golang → rtk → types) |
| `npm run build:bundle` | Bundle OpenAPI specs |
| `npm run build:golang` | Generate Go code |
| `npm run build:rtk` | Generate RTK Query clients |
| `npm run generate:types` | Generate TypeScript types |
| `npm run build` | Build TypeScript with tsup (generates dist/) |

---

## Troubleshooting

### oapi-codegen not found, or not the pinned version
`generate-golang.js` names the copy it found and its version. Install the pinned version:
```bash
go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.5.1
```
That replaces the copy in your `go install` directory. To keep another version there for other projects, install the pinned one elsewhere and put it first on `PATH`:
```bash
GOBIN="$HOME/.local/oapi-codegen-v2.5.1" go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.5.1
export PATH="$HOME/.local/oapi-codegen-v2.5.1:$PATH"
```

### Node dependencies missing
```bash
npm install
# or
make setup
```

### _openapi_build directory missing
```bash
node build/bundle-openapi.js
# or
make bundle-openapi
```

### Schema reference errors
Ensure all `$ref` paths are correct and referenced schemas exist.

---

## Adding a New Schema Package

Schemas are discovered automatically! Just:

1. Create a new directory:
   ```bash
   mkdir -p schemas/constructs/v1beta1/mypackage
   ```

2. Add an `api.yml` file as the index for your construct:
   ```bash
   touch schemas/constructs/v1beta1/mypackage/api.yml
   ```

   The `api.yml` file should:
   - Reference all subschemas via `$ref` (e.g., `$ref: "./myschema.yaml#/..."`)
   - Define all API endpoints for this construct
   - Serve as the single entry point for code generation

3. Optionally add subschema files:
   ```bash
   touch schemas/constructs/v1beta1/mypackage/mypackage.yaml
   ```

   Subschema files contain individual schema definitions that are referenced by `api.yml`.

4. Run the build - it will be automatically discovered:
   ```bash
   make build
   npm run build  # Build TypeScript distribution
   ```

**Optional configurations in `build/lib/config.js`:**

- **Override package name:** If the Go package name should differ from the directory name:
  ```javascript
  const packageNameOverrides = {
    "v1beta1/mypackage": "differentname",
  };
  ```

- **Exclude from processing:** To skip a package entirely:
  ```javascript
  const excludePackages = [
    "v1beta1/mypackage",
  ];
  ```

- **Exclude from merge:** To generate Go code but not include in merged OpenAPI:
  ```javascript
  const excludeFromMerge = [
    "v1beta1/mypackage",
  ];
  ```
