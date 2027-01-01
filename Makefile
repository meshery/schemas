# Copyright Meshery Authors
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#    http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

include build/Makefile.core.mk
include build/Makefile.show-help.mk

#-----------------------------------------------------------------------------
# Schemas Site and public reference
#-----------------------------------------------------------------------------
.PHONY: site site-data-test test-site-data site-data-generate generate-site-data generate-site-index

jekyll = bundle exec jekyll

## Build and run schemas.meshery.io website
site: site-data-generate
	bundle install
	$(jekyll) serve --drafts --incremental --livereload

## Run site data generation regression tests
site-data-test:
	node --test tests/generate-site-data.test.js

## Backward-compatible alias for site data tests
test-site-data: site-data-test

## Capture the latest schema versions for the Jekyll site data
site-data-generate:
	node build/generate-site-data.js

## Backward-compatible alias for generating schemas site data
generate-site-data: site-data-generate

## Backward-compatible alias for generating schemas site data
generate-site-index: site-data-generate

#-----------------------------------------------------------------------------
# OpenAPI spec
#-----------------------------------------------------------------------------
.PHONY: setup generate-ts test-generate-ts generate-enums-ts test-enums-ts test-generated-outputs publish-ts bundle-openapi openapi-compat-report test-openapi-compat generate-golang test-gofmt test-generate-golang generate-rtk test-rtk generate-python test-python generate-rust test-rust test-ts golangci validate-schemas validate-schemas-strict audit-schemas audit-schemas-full audit-schemas-style-full audit-schemas-debt-full audit-schemas-gate

## (Re)Initialize Golang (go.mod) and Node (package.json) manifests
setup:
	go mod tidy
	npm install --legacy-peer-deps

## Generate typescript library, json templates, yaml templates
generate-ts:
	npm run generate:types
	$(MAKE) --no-print-directory test-generate-ts

## Run TypeScript type generation regression tests (reads schema sources, needs no bundle)
test-generate-ts:
	node --test tests/generate-typescript.test.js

## Generate TypeScript runtime constants for `x-ts-const` OpenAPI enums (requires bundle-openapi)
generate-enums-ts:
	npm run generate:enums:ts
	$(MAKE) --no-print-directory test-enums-ts

## Run enum constant generation regression tests
test-enums-ts:
	node --test tests/generate-enums-ts.test.js

## Fail when generated output remains for a removed construct, and test the prune
test-generated-outputs:
	node --test tests/generated-outputs.test.js

## Bundle Typescript library, json templates, yaml templates
build-ts: generate-ts
	rm -rf dist/
	npm run build

## Publish schemas package to @meshery/schemas on npmjs.com
publish-ts: build-ts
	npm run publish-ts-lib

## Bundle and merge OpenAPI specifications into _openapi_build/
bundle-openapi: dep-check
	node build/bundle-openapi.js

## Report breaking changes in the Meshery OpenAPI bundle against a base revision (advisory; BASE_REF=origin/master, optional SUMMARY_FILE=report.md)
openapi-compat-report: bundle-openapi
	@test -n "$(BASE_REF)" || { echo "BASE_REF is required, for example: make openapi-compat-report BASE_REF=origin/master"; exit 1; }
	node build/openapi-compat-report.js --base-ref "$(BASE_REF)" $(if $(SUMMARY_FILE),--summary-file "$(SUMMARY_FILE)")

## Run OpenAPI compatibility report regression tests (runs the pinned oasdiff through Go)
test-openapi-compat:
	node --test tests/openapi-compat-report.test.js

## Generate Golang Models (requires bundle-openapi)
generate-golang: bundle-openapi
	node build/generate-golang.js
	$(MAKE) --no-print-directory test-gofmt
	$(MAKE) --no-print-directory test-generate-golang

## Run gofmt helper regression tests
test-gofmt:
	node --test tests/gofmt.test.js

## Run Go generator regression tests (parameter aliases, import mappings)
test-generate-golang:
	node --test tests/oapi-codegen.test.js tests/generate-golang-parameter-aliases.test.js tests/generate-golang-yaml-tags.test.js tests/validate-schemas-generate-golang.test.js

## Generate RTK Query clients (requires bundle-openapi)
generate-rtk: bundle-openapi
	node build/generate-rtk.js
	$(MAKE) --no-print-directory test-rtk

## Run RTK Query generation regression tests (requires bundle-openapi)
test-rtk: bundle-openapi
	# RTK error handling imports types from this generated core package.
	SCHEMA_PACKAGE=v1beta2/core npm run generate:types
	node --test tests/generate-rtk.test.js
	node --test tests/readonly-request-body.test.js
	node --test tests/environment-connections-response.test.js
	node --test tests/event-mutation-providers.test.js
	node --test tests/view-filters-types.test.js
	node --test tests/validate-schemas-bundle-openapi.test.js

## Generate Python client, pilot constructs only (requires bundle-openapi and the pinned pip toolchain)
generate-python: bundle-openapi
	node build/generate-python.js

## Guard the committed Python client against its manifest, install the distribution, run the pytest round-trip (refresh with generate-python)
test-python: bundle-openapi
	node --test tests/generate-python.test.js
	python3 -m pip install ./python/generated
	python3 -m pytest python/tests -q

## Generate Rust models and client, pilot constructs only (requires bundle-openapi and the toolchain pinned in rust-toolchain.toml)
generate-rust: bundle-openapi
	node build/generate-rust.js

## Guard the committed Rust crate against its manifest, then fmt, clippy, test it and build it for wasm32 (refresh with generate-rust)
test-rust: bundle-openapi
	node --test tests/generate-rust.test.js
	cd build/rust-gen && cargo fmt --check && cargo clippy --locked --all-targets -- -D warnings
	cd rust && cargo fmt --check
	cd rust && cargo clippy --locked --all-targets -- -D warnings
	cd rust && cargo test --locked
	cd rust && cargo build --locked --lib --target wasm32-unknown-unknown

## Run TypeScript unit tests (node --test with native type-stripping; needs Node >= 22.18, where it is on by default)
test-ts:
	npm test

## Generate Golang Models (legacy alias for generate-golang)
golang-generate: generate-golang

#-----------------------------------------------------------------------------
# Permissions
#-----------------------------------------------------------------------------
.PHONY: generate-permissions generate-permissions-go generate-permissions-ts test-permissions-source test-workflows check-dependents-go-version test-oauth-scopes test-oauth-verified-clients test-permission-args test-no-mistakes-worktree test-golang

## Generate Go permission key constants from permissions.csv
generate-permissions-go:
	node build/generate-permission-golang.js

## Generate TypeScript permission key constants from permissions.csv
generate-permissions-ts:
	node build/generate-permissions-ts.js

## Generate both Go and TypeScript permission key constants
generate-permissions: generate-permissions-go generate-permissions-ts
	$(MAKE) --no-print-directory test-oauth-scopes
	$(MAKE) --no-print-directory test-oauth-verified-clients

## Check that build/permissions.csv and its generated constants satisfy the Go code and tests that read them
test-permissions-source:
	go build ./...
	go test ./validation/... ./models/...

## Run the GitHub Actions workflow tests (job order, triggers, the refresh's check before its commit, the bump jobs' Go check)
test-workflows:
	node --test tests/publish-openapi-docs.workflow.test.js tests/publish-schemas.workflow.test.js tests/refresh-permissions.workflow.test.js tests/check-dependents-go-version.test.js

## Check that go.mod's go line is at or below the Go each notify-dependents bump job runs (reads the dependents' go.mod from GitHub)
check-dependents-go-version:
	node build/check-dependents-go-version.js

## Run OAuth scope map regression tests (scope -> keychain -> permission keys)
test-oauth-scopes:
	node --test tests/oauth-scopes.test.js

## Run verified-client list regression tests (entry rules, generated Go/TS equal the JSON)
test-oauth-verified-clients:
	node --test tests/oauth-verified-clients.test.js

## Run the permission rename script tests (build/apply-permissions-updates.js)
test-apply-permissions:
	node --test tests/apply-permissions-updates.test.js

## Run the permission generator argument tests (build/lib/permission-args.js)
test-permission-args:
	node --test tests/permission-args.test.js

## Run the build/no-mistakes.js tests (a run reaches its own worktree's gate)
test-no-mistakes-worktree:
	node --test tests/no-mistakes-worktree.test.js

## Run Go tests
test-golang:
	go build ./...
	go test ./... -v

## Lint check Meshery Server.
golangci: dep-check
	golangci-lint run

## Validate schema design rules (Dual-Schema Pattern, additionalProperties)
validate-schemas:
	go run ./cmd/validate-schemas

## Fail on all schema design, style, and contract debt across validated APIs
validate-schemas-strict:
	go run ./cmd/validate-schemas --strict-consistency --style-debt --contract-debt

## Report new advisory schema issues without failing the build (uses advisory baseline)
audit-schemas:
	go run ./cmd/validate-schemas --warn

## Fail on any blocking violation or unbaselined advisory schema issue
audit-schemas-gate:
	go run ./cmd/validate-schemas --warn-fail

## Report the full actionable advisory schema backlog without failing the build
audit-schemas-full:
	go run ./cmd/validate-schemas --warn --no-baseline

## Report the full advisory backlog including legacy style debt without failing the build
audit-schemas-style-full:
	go run ./cmd/validate-schemas --warn --no-baseline --style-debt

## Report the full advisory backlog including legacy style and contract debt without failing the build
audit-schemas-debt-full:
	go run ./cmd/validate-schemas --warn --no-baseline --style-debt --contract-debt

## Regenerate the Phase 0 field-count baseline artifact
.PHONY: baseline-field-count
baseline-field-count:
	go run ./cmd/phase0-field-count

## Regenerate the Phase 0 tag-divergence baseline artifact
## (scans json/db struct tags in $(MESHERY_REPO) and $(CLOUD_REPO))
.PHONY: baseline-tag-divergence
baseline-tag-divergence:
	@go run ./cmd/phase0-tag-divergence \
		$(if $(MESHERY_REPO),--meshery-repo=$(MESHERY_REPO)) \
		$(if $(CLOUD_REPO),--cloud-repo=$(CLOUD_REPO))

## Regenerate the Phase 0 consumer-audit verbatim baseline
## (captures verbose make consumer-audit output against local sibling repos)
.PHONY: baseline-consumer-audit
baseline-consumer-audit:
	@output_dir=validation/baseline; \
	output_file=$$output_dir/consumer-audit.txt; \
	mkdir -p "$$output_dir"; \
	tmp_file=$$(mktemp "$$output_dir/consumer-audit.txt.XXXXXX"); \
	if $(MAKE) --no-print-directory consumer-audit \
		MESHERY_REPO="$(if $(MESHERY_REPO),$(MESHERY_REPO),../meshery)" \
		CLOUD_REPO="$(if $(CLOUD_REPO),$(CLOUD_REPO),../meshery-cloud)" \
		VERBOSE=1 > "$$tmp_file"; then \
		mv "$$tmp_file" "$$output_file"; \
		echo "phase0-consumer-audit: captured $$(wc -l < $$output_file) lines -> $$output_file"; \
	else \
		status=$$?; \
		rm -f "$$tmp_file"; \
		echo "phase0-consumer-audit: consumer-audit failed (exit $$status); baseline unchanged" >&2; \
		exit $$status; \
	fi

## Regenerate the Phase 0 consumer-dependency graph
## (Go + TS imports of schemas across all three downstream repos)
.PHONY: baseline-consumer-graph
baseline-consumer-graph:
	@go run ./cmd/phase0-consumer-graph \
		$(if $(MESHERY_REPO),--meshery-repo="$(MESHERY_REPO)") \
		$(if $(CLOUD_REPO),--cloud-repo="$(CLOUD_REPO)") \
		$(if $(EXTENSIONS_REPO),--extensions-repo="$(EXTENSIONS_REPO)")

#-----------------------------------------------------------------------------
# Consumer audit (schemas vs. consumer repos)
#-----------------------------------------------------------------------------
.PHONY: consumer-audit consumer-audit-update

# Override via:
#   make consumer-audit MESHERY_REPO=../meshery CLOUD_REPO=../meshery-cloud \
#                       EXTENSIONS_REPO=../meshery-extensions
# Each *_REPO variable is optional; the audit iterates every registered
# consumer (Go Gorilla, Go Echo, TypeScript RTK Query) and skips trees that
# were not provided. MESHERY_REPO_UI / CLOUD_REPO_UI override the TS scan
# path independently of the Go path (rarely needed — only when the UI lives
# in a separate checkout).
MESHERY_REPO     ?=
CLOUD_REPO       ?=
EXTENSIONS_REPO  ?=
MESHERY_REPO_UI  ?=
CLOUD_REPO_UI    ?=
SHEET_ID         ?=
CREDENTIALS      ?=

## Dry-run the consumer audit without reconciling or updating Google Sheets.
consumer-audit:
	@go run ./cmd/consumer-audit \
		$(if $(MESHERY_REPO),--meshery-repo=$(MESHERY_REPO)) \
		$(if $(CLOUD_REPO),--cloud-repo=$(CLOUD_REPO)) \
		$(if $(EXTENSIONS_REPO),--extensions-repo=$(EXTENSIONS_REPO)) \
		$(if $(MESHERY_REPO_UI),--meshery-repo-ui=$(MESHERY_REPO_UI)) \
		$(if $(CLOUD_REPO_UI),--cloud-repo-ui=$(CLOUD_REPO_UI)) \
		$(if $(VERBOSE),--verbose)

## Reconcile the consumer audit against the canonical Google Sheet and update it.
consumer-audit-update:
	@if [ -z "$(SHEET_ID)" ] || [ -z "$(CREDENTIALS)" ]; then \
		echo "consumer-audit-update: SHEET_ID and CREDENTIALS are required"; exit 1; \
	fi
	@go run ./cmd/consumer-audit \
		$(if $(MESHERY_REPO),--meshery-repo=$(MESHERY_REPO)) \
		$(if $(CLOUD_REPO),--cloud-repo=$(CLOUD_REPO)) \
		$(if $(EXTENSIONS_REPO),--extensions-repo=$(EXTENSIONS_REPO)) \
		$(if $(MESHERY_REPO_UI),--meshery-repo-ui=$(MESHERY_REPO_UI)) \
		$(if $(CLOUD_REPO_UI),--cloud-repo-ui=$(CLOUD_REPO_UI)) \
		$(if $(VERBOSE),--verbose) \
		--sheet-id=$(SHEET_ID) \
		--credentials=$(CREDENTIALS)

#-----------------------------------------------------------------------------
# Schema information
#-----------------------------------------------------------------------------
.PHONY: schemas-versions schemas-versions-latest

## List all schema constructs with their available API versions
schemas-versions:
	@ls -d schemas/constructs/v*/*/api.yml 2>/dev/null \
		| sed 's|schemas/constructs/||;s|/api.yml||' \
		| awk -F/ '{ constructs[$$2] = constructs[$$2] ? constructs[$$2] " " $$1 : $$1 } \
			END { for (c in constructs) printf "%-20s %s\n", c, constructs[c] }' \
		| sort

## List only the latest API version of each schema construct
schemas-versions-latest:
	@ls -d schemas/constructs/v*/*/api.yml 2>/dev/null \
		| sed 's|schemas/constructs/||;s|/api.yml||' \
		| awk -F/ '{ constructs[$$2] = $$1 } \
			END { for (c in constructs) printf "%-20s %s\n", c, constructs[c] }' \
		| sort

## Generate and bundle schema package (bundles OpenAPI, generates Go, RTK, TypeScript, and permissions)
build: validate-schemas bundle-openapi generate-golang  generate-rtk generate-ts generate-enums-ts generate-permissions build-ts test-golang

#-----------------------------------------------------------------------------
# Dependencies
#-----------------------------------------------------------------------------
.PHONY: dep-check
#.SILENT: dep-check

INSTALLED_GO_VERSION = $(shell go version)
OAPI_CODEGEN_MODULE = $(shell node -p "require('./build/lib/config.js').oapiCodegen.module")
OAPI_CODEGEN_VERSION = $(shell node -p "require('./build/lib/config.js').oapiCodegen.version")

## Check local system for required dependencies
dep-check:

# golang
ifeq (,$(findstring $(GOVERSION), $(INSTALLED_GO_VERSION)))
# Only send a warning.
	@echo "Dependency missing: go$(GOVERSION). Ensure 'go$(GOVERSION).x' is installed and available in your 'PATH'"
	@echo "GOVERSION: " $(GOVERSION)
	@echo "INSTALLED_GO_VERSION: " $(INSTALLED_GO_VERSION)
# Force error and stop.
#	$(error Found $(INSTALLED_GO_VERSION). \
#	 Required golang version is: 'go$(GOVERSION).x'. \
#	 Ensure go '$(GOVERSION).x' is installed and available in your 'PATH'.)
endif

# oapi-codegen
# The pin lives in build/lib/config.js (oapiCodegen), which CI reads too. A missing copy is
# installed at the pin. A copy of another version is left in place, since it may serve other
# projects: build/generate-golang.js refuses it, and this warns first with the install command.
	@if ! command -v oapi-codegen >/dev/null 2>&1; then \
		echo "Dependency missing: oapi-codegen. Installing $(OAPI_CODEGEN_VERSION)"; \
		go install $(OAPI_CODEGEN_MODULE)@$(OAPI_CODEGEN_VERSION); \
	elif [ "$$(oapi-codegen --version 2>/dev/null | tail -n 1)" != "$(OAPI_CODEGEN_VERSION)" ]; then \
		echo "Warning: $$(command -v oapi-codegen) is not oapi-codegen $(OAPI_CODEGEN_VERSION); Go generation will refuse it."; \
		echo "Install the pinned version with: go install $(OAPI_CODEGEN_MODULE)@$(OAPI_CODEGEN_VERSION)"; \
		found_dir="$$(dirname "$$(command -v oapi-codegen)")"; \
		install_dir="$$(go env GOBIN)"; \
		[ -n "$$install_dir" ] || install_dir="$$(go env GOPATH | cut -d: -f1)/bin"; \
		if [ "$$found_dir" != "$$install_dir" ]; then \
			echo "It installs into $$install_dir, which must then come before $$found_dir on PATH."; \
		fi; \
	fi
