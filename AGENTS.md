# Meshery Schemas - Coding Agent Instructions

This is the central schema repository for the Meshery platform. Schemas here drive Go struct generation, TypeScript type generation, and RTK Query client generation. Mistakes in schema design propagate into generated code across multiple downstream repos (meshery/meshery, layer5io/meshery-cloud).

> **This file is a routing and policy overview.** The critical rules - the
> dual-schema pattern, casing, and generated-artifact warnings - live inline
> below. Long-form reference material lives in `docs/` and is linked from the
> [Detailed references](#detailed-references) section. Keep this file concise:
> Claude Code warns when it exceeds 40k characters.
>
> `CLAUDE.md` is a symlink to this file. Edit `AGENTS.md` only.

## Source of Truth

The source of truth for a construct's API contract depends on where it is in the migration lifecycle:

1. **Pre-migration** - While a construct is being migrated from a downstream repository (e.g., `layer5io/meshery-cloud`) into meshery/schemas, the downstream implementation is the reference for field discovery: field names, types, JSON tags, and database column mappings.
2. **Post-migration** - Once a construct has been fully migrated and its schema is defined here, **meshery/schemas becomes the permanent, authoritative source of truth.** Downstream repositories must conform to the contract defined here, not the reverse.

For constructs that have been migrated:

- When a downstream repository's implementation diverges from the schema contract defined here, **this repository is correct** and the downstream code must be updated.
- When cross-construct consistency requires a change that conflicts with current downstream implementation, make the breaking change here and open issues in affected repositories documenting the required migration.
- Do not weaken schema contracts, skip validation rules, or introduce inconsistent patterns to accommodate legacy downstream code.

## Build

```bash
make build       # generate Go structs + TypeScript types + RTK clients
make validate-schemas  # run repository schema validation rules
npm run build    # build TypeScript distribution (dist/)
```

Generated artifacts (`models/`, `typescript/generated/`, `python/generated/`, `rust/src/<construct>/`) are committed by automation on `master`. The TypeScript distribution in `dist/` is produced by the npm build/publish workflow and is not committed to this repo. Do not edit generated artifacts by hand, and do not manually commit regenerated output in normal PRs unless the change explicitly requires it (a PR that alters a bundled Python or Rust pilot spec must commit regenerated `python/generated/` or `rust/` output; see [`docs/schema-tooling.md`](docs/schema-tooling.md#python-client-generation-pilot-issue-1240) and [Rust client generation](docs/schema-tooling.md#rust-client-generation-pilot)).

**Never hand-edit generated output:**

- ❌ Generated Go code in `models/`
- ❌ Generated TypeScript in `typescript/generated/`
- ❌ Generated Python client in `python/generated/` (`pyproject.toml` and `src/meshery_schemas/__init__.py` are hand-maintained scaffolding, not generator output)
- ❌ Generated Rust modules in `rust/src/<construct>/` and `rust/.rust-gen-manifest.json` (`rust/Cargo.toml`, `rust/src/lib.rs`, `rust/README.md` and `rust/tests/` are hand-maintained scaffolding, not generator output)
- ❌ Built files in `dist/`

The Go generators (`build/generate-golang.js`, `build/generate-permission-golang.js`)
run every file they emit through `gofmt -w` as their final step via
`build/lib/gofmt.js`, so generated Go under `models/` is gofmt-clean as generated.
Any new emitter of Go source must do the same. Hand-written Go in `models/`
(`*_helper.go`, `const.go`, `import.go`, `*_conversion.go`, `models/core/`) is not
covered by that step.

Removing a construct removes its generated output in the same PR. The generators prune
output directories whose construct is gone, and `make test-generated-outputs` fails while
one is committed. See [`docs/superseded-construct-consumer-verification.md`](docs/superseded-construct-consumer-verification.md#removing-a-construct-removes-its-generated-output).

## Required on Every PR

- **Tests accompany every behavioral change.** Run every locally-runnable test
  before requesting review; never defer runnable coverage to reviewers or
  follow-up PRs.
- **Documentation accompanies every behavioral change, in both forms:**
  - External, user-facing: docs.meshery.io and the published OpenAPI documentation - update whenever the change is
    user-visible.
  - Internal, developer-facing: this repo's [`docs/`](docs/) - update whenever
    architecture, workflows, or contracts change.
- **Schema-aware changes**: run `make validate-schemas && make consumer-audit` before pushing.
- **Sign off every commit** (`git commit -s`).
- **No AI attribution** in commits, PR descriptions, comments, or code.

Always run `make build`, `go test ./...`, and `npm run build` before committing schema changes. See [Common Mistakes](docs/schema-review-checklist.md#common-mistakes-to-avoid) and the [Checklist for Schema Changes](docs/schema-review-checklist.md#checklist-for-schema-changes) for the full pre-PR list.

## AXI Agent Tooling

- Use the `gh-axi` CLI tool to interact with GitHub. Prefer `gh-axi` over `gh`.
- Use `chrome-devtools-axi` for browser automation (navigate, snapshot, click, fill forms, run JS, inspect console/network) in place of raw Playwright/chrome-devtools MCP for ad hoc tasks.
- Run `quota-axi` to check local agent-provider quota windows before long-running work.
- Use the `lavish` skill (`lavish-axi` CLI) to turn a plan, comparison, or report into a reviewable HTML artifact.
- **Work in a treehouse worktree, never in the main clone.** Other agent sessions and the
  no-mistakes pipeline share the main clone. Take a worktree with
  `treehouse get --lease -b <branch>` (it prints the path; `--base <branch>` starts it from
  another branch), work there, and release it with `treehouse return <path>` once the change
  has merged. `treehouse status` lists the pool. Never make one with `git worktree add` or a
  second clone.
- **Land every change through no-mistakes.** Commit in
  the worktree, then run `node build/no-mistakes.js axi run --intent "<goal>"` (a worktree
  that `no-mistakes status` reports as not initialized needs `node build/no-mistakes.js init`
  once). Run every `no-mistakes` command through `node build/no-mistakes.js`: it sends the run to
  this worktree's own gate, where the bare command can send it to another worktree's (see
  [`docs/schema-tooling.md`](docs/schema-tooling.md#running-no-mistakes-from-a-worktree)).
  `axi status` shows the step and its findings, and `axi respond` answers a review gate. The
  pipeline reviews, tests, pushes and opens the pull request. Drive it with the vendored skill at
  `.agents/skills/no-mistakes/SKILL.md`. Run as many times as needed. If repeated runs keep
  flagging the same issue, open an issue and hand the pull request to a human. Rerunning does
  not waive the merge gate.
- **A pull request that changes any path outside documentation, the website, and CI merges only with a green no-mistakes run on its current head.** Documentation is `docs/**`. The website (`schemas.meshery.io`) is `site/**`, root `CNAME`, `_config.yml`, `Gemfile`, and `Gemfile.lock`. CI is `.github/workflows/**`. The check is `PR must be raised via no-mistakes`: `review`, `test`, and `document` must each be `completed` in a head-bound attestation.

### Where skills live

`.agents/skills/` is the single source of truth for this repo's agent skills. `.claude/skills` is a
relative symlink to it - add, edit, and remove skills under `.agents/skills/` only, and never replace
that symlink with a real directory. Codex and OpenCode read `.agents/skills` natively, so no
`.codex/skills` or `.opencode/skills` link is needed.

## The Dual-Schema Pattern (REQUIRED)

This is the most critical design rule in this repo. Every agent or contributor MUST follow it.

### Rule 1: `<construct>.yaml` = response schema only

The YAML file for an entity represents the **full server-side object** as returned in API responses. It is NOT a request body schema.

**Required properties of every entity `.yaml`:**

- `additionalProperties: false` at the top level
- All server-generated fields defined in `properties`: `id`, `created_at`, `updated_at`, `deleted_at`
- Server-generated fields that are always present belong in `required`

Exception: a **record-value construct** (a value a generic store keeps as sent: a ledger entry's `value` or an `Event`'s `metadata`; it may declare typed reads but no writes) has no server-generated fields, so it declares none and its `*Payload` carries the same field set. See [the authoring reference](docs/schema-authoring-reference.md#record-value-constructs-have-no-server-generated-fields).

Exception: a **read-through construct** (has endpoints but no stored row; every call reads the object from another system or computes it, e.g. `oauth_consent_request`) declares no `id`, `created_at`, `updated_at` or `deleted_at`. See [the authoring reference](docs/schema-authoring-reference.md#read-through-constructs-have-no-stored-row).

Exception: a **definition construct** (no endpoints and no stored row; a document components publish as files, e.g. `error`) declares no `id`, `created_at`, `updated_at` or `deleted_at`. See [the authoring reference](docs/schema-authoring-reference.md#definition-constructs-have-neither-endpoints-nor-a-stored-row).

Exception: a **time series construct** (one row per subject or post per day or period, e.g. `metric_daily`) is keyed by what it measures and declares no `id` or `deleted_at`; the seeded `metric_definition` catalog, which no API writes, also declares no `createdAt` or `updatedAt`. See [the authoring reference](docs/schema-authoring-reference.md#time-series-rows-are-keyed-by-what-they-measure).

### Rule 2: Every writable entity needs a `*Payload` schema in `api.yml`

For any entity that has `POST` or `PUT` operations, define a `{Construct}Payload` schema in `api.yml` that:

- Contains **only client-settable fields** - no `created_at`, `updated_at`, `deleted_at`
- Makes `id` optional with `json:"id,omitempty"` for upsert patterns
- Is the schema referenced by all `requestBody` entries for `POST`/`PUT`

### Rule 3: POST/PUT requestBody MUST reference `*Payload`, never the entity schema

Referencing the full entity schema in a `requestBody` is WRONG - it forces clients to supply server-generated fields. Reference the `{Construct}Payload` schema instead.

Worked YAML examples for all three rules (entity schema, payload schema, WRONG vs CORRECT requestBody) live in [Dual-schema pattern examples](docs/schema-authoring-reference.md#dual-schema-pattern-examples).

### Canonical reference implementations

When uncertain, model new schemas on these:

- `schemas/constructs/v1beta1/connection/` - `connection.yaml` + `ConnectionPayload` in `api.yml`
- `schemas/constructs/v1beta1/key/` - `key.yaml` + `KeyPayload` in `api.yml`
- `schemas/constructs/v1beta1/team/` - `team.yaml` + `teamPayload`/`teamUpdatePayload` in `api.yml`
- `schemas/constructs/v1beta1/environment/` - `environment.yaml` + `environmentPayload` in `api.yml`

## Checklist for new entity schemas

Before opening a PR that adds an entity schema, walk the "(New entity)" and "(New endpoint)" items in the
[Checklist for Schema Changes](docs/schema-review-checklist.md#checklist-for-schema-changes).

## Casing rules at a glance

(The ecosystem's identifier naming conventions. Downstream repos cite this section as `meshery/schemas/AGENTS.md § Casing rules at a glance` - do not rename it.)

> **Casing is the single most error-prone area.** The full authority - the
> per-layer casing table and its compatibility caveats - lives in
> [`docs/casing-rules.md`](docs/casing-rules.md). The reader-friendly
> cross-repo directory (26-row before/after table) is in
> [`docs/identifier-naming-contributor-guide.md`](docs/identifier-naming-contributor-guide.md)
> (canonical URL: <https://github.com/meshery/schemas/blob/master/docs/identifier-naming-contributor-guide.md>).

**Wire is camelCase everywhere; DB is snake_case; Go fields follow Go idiom; the ORM layer is the sole translation boundary.**

This repo IS the authority for that contract. The contract is not optional; deviations block PRs via the schemas consumer-audit CI gate. On any conflict, schemas wins - downstream repos file discrepancies as issues against `meshery/schemas`, not locally.

- Property names: for **newly authored API versions**, use **camelCase on the wire, uniformly.** New schema properties and their JSON tags use `camelCase`. For DB-backed fields, the `x-oapi-codegen-extra-tags.db` tag carries the snake_case DB column name separately from the wire identifier. For an already-published API version that publishes `snake_case` on the wire, additions to that same version must preserve the version's published wire casing until the resource is version-bumped; do not perform partial casing migrations within a version.
- ID-suffix fields: `lowerCamelCase` + `Id` (`modelId`, `registrantId`)
- `Id` (camelCase), never `ID`, in URL params, JSON tags, and TypeScript properties.
- New enum values: lowercase words (`enabled`, `ignored`, `duplicate`); preserve published enum literals as-is within the same API version
- Object names: singular nouns (`model`, `component`, `design`)
- `components/schemas` names: PascalCase nouns (`Model`, `Component`, `KeychainPayload`)
- Files/folders: lowercase (`api.yml`, `keychain.yaml`, `templates/keychain_template.json`)
- Endpoint paths: kebab-case, plural nouns, and the `/api` prefix that the authenticated API surface is served under (`/api/workspaces`, `/api/environments`). The declared path must **equal the route the server serves** - nothing prepends `/api` at build time, so a path that does not match ships a client that 404s at runtime without failing any build or validation step. Carry `/api` only where the router group actually applies it: `/user/schedules` is registered on the bare router and is correct without it. Verify against the consumer's route registration (Echo groups supply the prefix); see [`docs/http-api-design.md`](docs/http-api-design.md#declared-paths-are-absolute---there-is-no-implicit-api-prefix).
- Path params: camelCase with `Id` suffix (`{subscriptionId}`, `{connectionId}`, `{orgId}` - NOT `{orgID}`, NOT `{org_id}`)
- `operationId`: lower camelCase verbNoun (`createKeychain`, `updateEnvironment` - NOT `CreateKeychain`, NOT `UpdateEnvironment`)

**Partial casing migrations are forbidden.** Do not recase selected fields within a published API version. If the wire format must change, introduce a new API version and migrate the resource consistently there. See [`docs/casing-rules.md`](docs/casing-rules.md).

## File structure for a construct

Every construct directory `schemas/constructs/<version>/<construct>/` holds `api.yml` (OpenAPI spec: endpoints + all schema definitions), `<construct>.yaml` (entity/response schema), `templates/` (example instances), and optional `forms/` (RJSF form schemas). Full layout: [File structure for a construct](docs/schema-authoring-reference.md#file-structure-for-a-construct).

Auto-generated Go structs live in `models/<version>/<construct>/<construct>.go` (**do not edit**); manual helpers in `<construct>_helper.go` (SQL driver, `Entity` interface, `TableName()`). See [Go helper files](docs/schema-authoring-reference.md#go-helper-files).

## x-internal annotation

**Required on every operation.** The bundler and validate-schemas Rule 14 reject operations that omit it:

- `x-internal: ["cloud"]` - cloud-only (`_openapi_build/cloud_openapi.yml`)
- `x-internal: ["meshery"]` - Meshery-only (`_openapi_build/meshery_openapi.yml`)
- `x-internal: ["cloud", "meshery"]` - both bundled outputs

## Route ownership (`x-supersedes`)

A newer version moves a route from an older one by setting `x-supersedes: <older version>` on the operation. The bundler then merges only the owner's declaration. Any other duplicate route fails the bundle. See [`docs/http-api-design.md`](docs/http-api-design.md#route-ownership-across-versions).

## Release Procedure

**Use the `meshery-schemas-release` skill** (`/meshery-schemas-release`) to cut releases - it automates the entire procedure and includes safeguards.
**CRITICAL: Do not manually create releases** - no `gh release create`, no manual `npm publish`, no hand-edited release notes, no manual version bumps.
The chain: push to `master` -> `generate-artifacts-from-schemas.yml` self-commits generated artifacts -> `release-drafter.yml` refreshes the draft release -> a human publishes the draft -> publish workflows fan out (`publish-schemas.yml`, npm publish, downstream notifications, OpenAPI docs).
Full procedure, the What NOT to Do list, and versioning policy: [`docs/release-procedure.md`](docs/release-procedure.md). Skill usage and troubleshooting: [`docs/release-procedure-skill.md`](docs/release-procedure-skill.md).

## Detailed references

Long-form reference material lives in `docs/` to keep this file concise. Consult these when you need the full detail:

- **[`docs/casing-rules.md`](docs/casing-rules.md)** - the authoritative per-layer casing table (DB / Go / wire / URL / operationId / TS) and its compatibility caveats.
- **[`docs/identifier-naming-contributor-guide.md`](docs/identifier-naming-contributor-guide.md)** - reader-friendly cross-repo naming directory with before/after examples.
- **[`docs/http-api-design.md`](docs/http-api-design.md)** - HTTP method semantics, response codes, bulk-delete-via-POST, resource grouping, path structure.
- **[`docs/schema-authoring-reference.md`](docs/schema-authoring-reference.md)** - dual-schema worked examples, per-property validation rules (37-42), `x-id-format: external`, RJSF form schemas + enforcement tests, Go helper files, `x-internal`, SQL driver (`Scan`/`Value`) rules, and how a `default` reads in generated TypeScript request and response types.
- **[`docs/schema-review-checklist.md`](docs/schema-review-checklist.md)** - intentional design decisions (do not flag), the common mistakes to avoid, and the full pre-PR schema-change checklist.
- **[`docs/schema-tooling.md`](docs/schema-tooling.md)** - identifier-naming migration status, advisory baseline, consumer audit tooling and CI behavior, and the advisory OpenAPI compatibility report (`make openapi-compat-report`).
- **[`docs/superseded-construct-consumer-verification.md`](docs/superseded-construct-consumer-verification.md)** - how to prove no downstream consumer is still on an `x-superseded-by` construct version; why import-path grepping is invalid on the TypeScript/RTK surface.
- **[`docs/release-procedure.md`](docs/release-procedure.md)** - full release flow, What NOT to Do, and versioning policy.
- **[`docs/release-procedure-skill.md`](docs/release-procedure-skill.md)** - using the `meshery-schemas-release` skill, verification commands, troubleshooting.
- **[`docs/environment-purpose-contract.md`](docs/environment-purpose-contract.md)** - what `Environment.purpose` means, why it is not client-settable, and what each consumer must enforce for that to hold.
- **[`docs/profile-contract.md`](docs/profile-contract.md)** - the profile construct, its workspace assignment, and its permission keys.
- **[`docs/platform-contract.md`](docs/platform-contract.md)** - the shared `Platform` value, how each platform enum relates to it, the documented extras and aliases, its titles for a reader, and how a platform is added.
- **[`docs/mention-alias-contract.md`](docs/mention-alias-contract.md)** - the mention alias construct: who's who per platform, its unique key, the upsert, and the keys that guard it.
- **[`docs/token-scoping-contract.md`](docs/token-scoping-contract.md)** - `Token.keychainIds` (unrestricted only when `keychainScoped` is false and `keychainIds` is empty) and `expiresAt`, set through `TokenCreatePayload`, and the effective-keys rule every token kind must enforce.
- **[`docs/oauth-consent-contract.md`](docs/oauth-consent-contract.md)** - the OAuth consent construct: list and revoke a user's connected apps by `clientId`.
- **[`docs/agent-approval-preference.md`](docs/agent-approval-preference.md)** - the typed `agentsActWithoutApproval` preference and its migration from the free-form `remoteProviderPreferences` value.
- **[`docs/content-item-contract.md`](docs/content-item-contract.md)** - the content item's typed `data` keys and who may write each, the replace, merge and retract writes, the two-gate approval rules, and why rules of engagement and thread fields are not in the contract.
- **[`docs/resource-sharing-contract.md`](docs/resource-sharing-contract.md)** - who may view, edit and share designs, views and filters: view-only `public`, `user` and `team` grants, `canEdit`, `canShare` and a design's `editorsCanShare`.
- **[`docs/identity-provider-contract.md`](docs/identity-provider-contract.md)** - bring-your-own single sign-on: the identity-providers environment, its connections, the masked client secret and `issuer` for OpenID Connect.
- **[`docs/model-provider-connection-contract.md`](docs/model-provider-connection-contract.md)** - bring-your-own-model connections: kinds and auth methods, the write-only secret and the base URL rule, failures, credential and quota health, no fallback, and the two permission keys.
- **[`docs/claim-contract.md`](docs/claim-contract.md)** - the claim construct: connection holders, expiry at read time, kept history, release outcomes, and its permission keys.
- **[`docs/oauth-consent-request-contract.md`](docs/oauth-consent-request-contract.md)** - the pending OAuth consent request: reading it by challenge, allow and deny, ownership, single-use challenges, and the verified mark that marks trust and never blocks.
- **[`docs/media-asset-contract.md`](docs/media-asset-contract.md)** - the media asset construct: create-upload-complete flow, per-use download URLs, `r2`/`gdrive` backends with no credential on the wire, limits, expiry, `locationStripped`, Blowhorn-owned Drive copies filed per activity (`copyMediaAsset`) and the organization removal setting.
- **[`docs/account-signup-contract.md`](docs/account-signup-contract.md)** - the unauthenticated programmatic account signup construct: proof-of-work challenge, PKCE-bound verification code, the 18 stable `AccountSignupError` codes, replay rules and why it has no `x-mcp`.
- **[`docs/platform-session-contract.md`](docs/platform-session-contract.md)** - the platform session construct: a desktop install reports browser sign-ins and `getPlatformSessions` answers where an account is signed in.
- **[`docs/chrome-profile-mapping-contract.md`](docs/chrome-profile-mapping-contract.md)** - the Chrome profile mappings a user registered and enabled: the report, the read, the report states and how sessions link to a mapping.
- **[`docs/mcp-operation-contract.md`](docs/mcp-operation-contract.md)** - the `x-mcp` operation extension for the hosted MCP server, the OAuth scopes (each one a keychain), the Rule 48 lint, `X-Current-Orgid` and `Idempotency-Key`.
- **[`docs/analytics-contract.md`](docs/analytics-contract.md)** - the typed, cursor-paged reads over the analytics ledgers and run records, the activity result of a content item, the entitlement summary, and the scope and key of each.
- **[`docs/analytics-history-contract.md`](docs/analytics-history-contract.md)** - the typed analytics history tables (subjects, the figure catalog, daily figures, activities, readings, rollups): their keys, merge rules, the catalog-key check on writes and range reads, the write window a collector reads from the capabilities document, the credential kind that read a day (`readWith`, contract 1.5), the plan window on every read, the take-out, workspace totals and the MCP tools.
- **[`docs/analytics-reports-contract.md`](docs/analytics-reports-contract.md)** - the analytics report document, closed-period snapshots, report schedules, snapshot shares to named addresses and the names and formats a shared snapshot carries, the catalog `lookbackDays` and the `unreadProfileEmail` preference.
- **[`docs/request-contract.md`](docs/request-contract.md)** - the generic request construct: kinds, the permission key that decides each, and why approve and deny are never tools.
- **[`docs/organization-smtp-test-operation.md`](docs/organization-smtp-test-operation.md)** - `testOrganizationSmtpConfiguration`: the send and probe modes, what a test records, what is never returned, the rate limit and the recipient policy.
- **[`docs/schedule-contract.md`](docs/schedule-contract.md)** - the schedule's schedulable actions, typed `params` with per-action `args` maps, the server-assigned `rowNumber`, run-now, `dryRun`, cancel as a state change, the ad-hoc approval rule and the hosted schedule tools.
- **[`docs/schedule-pause-contract.md`](docs/schedule-pause-contract.md)** - the narrow organization schedule pause and stop operations (`updateOrgSchedulePause`, `updateOrgScheduleStop` and their reads) and their keys, beside the broad organization updates.
- **[`docs/event-organization-contract.md`](docs/event-organization-contract.md)** - `Event.organizationId`, the `getEvents` `scope` query, and the `getEvents` filter shape with its `createdAt` bounds.
- **[`docs/event-notification-center-contract.md`](docs/event-notification-center-contract.md)** - optional `showInNotificationCenter` flag on `v1beta3/event` (`EventPayload`, `Event`, `EventResult`) for suppressing Notification Center display while keeping audit persistence (`meshery/meshery#11982`).
- **[`docs/design-event-metadata-contract.md`](docs/design-event-metadata-contract.md)** - the named shapes of design event metadata, its banned keys and 16 KB guard, the `status` `error` rule for an operation that did not complete, and why they have no `*Payload` twins.
- **[`docs/connection-design-organization-contract.md`](docs/connection-design-organization-contract.md)** - `Connection.organizationId` and design `organizationId` (`meshery_patterns`), both server-assigned.
- **[`docs/discovered-resource-envelope-contract.md`](docs/discovered-resource-envelope-contract.md)** - the platform-agnostic `discovered_resource` envelope MeshSync's discoverers emit, its MeshSync mirror, and payloads carried beside it.
- **[`docs/relationship-evaluation-engine-contract.md`](docs/relationship-evaluation-engine-contract.md)** - the authoritative relationship-evaluation wire contract for downstream evaluators.
- **[`docs/model-identity-contract.md`](docs/model-identity-contract.md)** - a model's identity is `core.ModelIdentityID(name, model.version, registrant.kind)`, the same in every schema version; its row ID is `core.ModelRowID(identity, hostID)`, one per registrant host; how `Create` reuses rows stored under pre-#1449 IDs.
- **[`docs/relationship-definition-taxonomy.md`](docs/relationship-definition-taxonomy.md)** - canonical kind/type/subType combinations and mutator vs mutated patch paths for relationship definitions.
- **[`docs/tenant-email-contract.md`](docs/tenant-email-contract.md)** - tenant transactional email: the `tenant_email_template` and `tenant_email_message` constructs, the org-bound keychain-scoped worker token, the Mustache subset with standalone-tag rule, the HTML checks, URL variables, limits, idempotency, send statuses and the stored `serverReply`.
- **[`docs/schedule-visibility-and-public-feed-contract.md`](docs/schedule-visibility-and-public-feed-contract.md)** - the schedule visibility enum and the unauthenticated public activity feed wire contract.
- **[`docs/credential-contract.md`](docs/credential-contract.md)** - the conditional credential write (`Credential.fingerprint`, `expectedFingerprint` on `updateUserCredential`, the 409 and the refresh-token flow) and managed credentials (`ManagedCredentialType`): refused on save, update, delete and transfer, listed without their secret.
- **[`docs/linkedin-connection-contract.md`](docs/linkedin-connection-contract.md)** - the LinkedIn connection: kind `linkedin` sub-type `oauth`, its named grants, its `LinkedInCredential` (issuing app, refresh token no read returns) and readable metadata (grants, needs-reconnect), start, callback and disconnect, why it never touches the browser-session LinkedIn connection, and what each consumer must enforce.
- **[`docs/youtube-connection-contract.md`](docs/youtube-connection-contract.md)** - the YouTube connection held by the account service: kind `youtube` sub-type `oauth`, the generic `HeldSignIn` shapes, read-only scopes, start, callback, state, short-lived access token and revoke, why no response carries the refresh token or client secret, and the person-registered client that keeps working.
- **[`docs/hosted-runner-contract.md`](docs/hosted-runner-contract.md)** - the hosted runner: schedule `placement` and `fallbackWaitMinutes`, the reserved `runner` connection kind and its consent operations, the internal `takeRunnerRuns` and run token claims, the organization `hostedRuns` switch and the four hosted features.
- **[`docs/blowhorn-desktop-contract.md`](docs/blowhorn-desktop-contract.md)** - the Blowhorn desktop shell, activity and revision reads: the embedded constructs, the secret-free account and member shapes, the key per part and `withheld`, cursor paging and the revision token.
- **[`docs/soft-delete-contract.md`](docs/soft-delete-contract.md)** - the canonical `DeletedAt` (`core.NullTime`) soft-delete contract, Pop/GORM compatibility, `sql.NullTime` migration guide, and deferred legacy entities.

## Questions?

If you're unsure about any schema modification:

1. Check existing schemas for patterns (e.g., `environment.yaml`, `connection.yaml`)
2. Look at `schemas/constructs/v1alpha1/core/api.yml` for available core schema definitions
3. Examine any construct's `api.yml` to see how subschemas are referenced and endpoints are defined
4. Check generated `.d.ts` files for actual type/property names
5. Review this document and the linked `docs/` references for guidelines
6. Test your changes with `make build` before committing

## Maintaining this file

Keep this file for knowledge useful to almost every future agent session in this project.
Do not repeat what the codebase already shows; point to the authoritative file or command instead.
Prefer rewriting or pruning existing entries over appending new ones.
When updating this file, preserve this bar for all agents and keep entries concise.
