# HTTP API Design Principles

> Detailed reference extracted from the top-level agent instructions
> (`AGENTS.md` / `CLAUDE.md`). These rules govern how endpoints are
> structured and are enforced in part by `make validate-schemas`.

## HTTP method semantics

| Use case | Method | Example |
|---|---|---|
| Create a resource | `POST` | `POST /api/workspaces` → 201 |
| Upsert a resource | `POST` | `POST /api/keys` → 200 |
| Update an existing resource | `PUT` or `PATCH` | `PUT /api/workspaces/{workspaceId}` → 200 |
| Non-CRUD action on a resource | `POST` to a sub-resource path | `POST /api/invitations/{invitationId}/accept` |
| Bulk delete | `POST` to a `/delete` sub-resource | `POST /api/designs/delete` → 200 |
| Single delete | `DELETE` | `DELETE /api/keys/{keyId}` → 204 |

**Do NOT use `DELETE` with a request body for bulk operations.** REST semantics do not define a request body for `DELETE`; many HTTP clients and proxies strip it silently. Use a `POST /api/{resources}/delete` sub-resource instead:

```yaml
# WRONG - DELETE with a request body
delete:
  operationId: deletePatterns
  requestBody:
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/PatternIds'

# CORRECT - POST sub-resource for bulk delete
post:
  operationId: deletePatterns
  summary: Bulk delete patterns by ID
  requestBody:
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/PatternIds'
  responses:
    "200":
      description: Patterns deleted
```

### Optional request bodies

A request body is optional unless it declares `required: true` (the OpenAPI default is `false`).
Declare it optional only when omitting it has defined meaning - `generateToken` omits it to mint an
unrestricted token. `@rtk-query/codegen-openapi` ignores `required: false` and types every body as
required, so `build/generate-rtk.js` (`markOptionalRequestBodies`) rewrites the generated
`*ApiArg` member to `body?:` for each such operation and fails the build if it cannot find it.
`tests/generate-rtk.test.js` type-checks a body-less call against the rewritten type.

## HTTP response codes

Rule 28 identifies a create `POST` by an `operationId` starting with `create`, `add`, or
`register` (case-insensitive). Give upserts and actions distinct verbs such as `upsertItem`
or `renewClaim`. Path suffixes and response descriptions do not affect classification.

| Code | Meaning | When to use |
|---|---|---|
| 200 | OK | Request succeeded; body contains the result (queries, upserts, actions) |
| 201 | Created | A new resource was created; body contains the new resource |
| 202 | Accepted | Request received; operation will complete asynchronously |
| 204 | No Content | Request succeeded; no response body (e.g., a single-resource `DELETE`) |

Use **201** (not 200) for `POST` endpoints that exclusively create a new resource. Use **200** for upsert operations where the resource may already exist. A create `POST` that accepts an `idempotencyKey` answers **201** on first creation and **200** with the originally recorded resource when the same caller repeats the key. A repeated key on the three operations that take the `Idempotency-Key` header (`insertContentItem`, `createSchedule` and `createScheduleClaim`) is the exception: it replays the stored response, so the first call's `201` comes back, and a key still in flight answers `409`; see [the `Idempotency-Key` section](mcp-operation-contract.md#idempotency-key). `createEvent` also answers **200** when it counts an occurrence or resolves a condition, `submitFailureDiagnostic` answers **200** for a repeat of a stored `diagnosticId` only when its `client.kind` matches and, if the stored report has an `installId` or an organization, those match too (a repeat that omits one is refused) (otherwise **409** and nothing changes; see [Surfaces, context and repeats](diagnostics-support-contract.md#surfaces-context-and-repeats)), and a server may answer a legacy create with **200**; see [Event correlation](event-correlation-contract.md). The `submitFailureDiagnostic` repeat answers (200 and 409) are not yet served: they are the contract Cloud must implement first.

Declare a success body only when the server sends one. Where it answers with the status alone, the response declares a `description` that says `No body` and no `content`, as the `200` of `assignBadges` and `getGithubAppStatus` do: a placeholder `type: object` makes every generated client type a value that never arrives. `make audit-schemas-gate` reports this shape (Rule 47), so the same pull request records the finding in the [advisory baseline](schema-tooling.md#advisory-baseline).

Declare an error response only when the server sends it, too. An operation on a path with a parameter declares a `404` for an unknown resource, and `make audit-schemas-gate` reports one that does not (Rule 23). Where the server deliberately answers an unknown resource with another status, such as a uniform `403` that does not reveal whether the resource exists, the operation names that 4xx status in `x-not-found-status` (a string, such as `"403"`) and declares it instead of a `404` it never sends. `getSupportCaseStatus` and `uploadSupportCasePackage` do this.

Response descriptions and response message text must not include the word `successfully`. Use neutral wording such as `Connection deleted`, `Webhook processed`, or `Plans response`.

Error responses are shared: `schemas/constructs/v1beta2/core/api.yml#/components/responses` defines
`400`, `401`, `403`, `404`, `409`, `500` and `502` (bad gateway - an upstream service such as
GitHub could not be reached or rejected the request). Reference them - directly, or through an
alias under the construct's own `components/responses` as the v1beta3 design construct does -
rather than redefining an error response inline. The one exception is a shared response whose
description is wrong for the operation: the shared `409` reads "Publish request already exists",
so a construct whose conflict means something else (`claim`, `schedule`) declares its own `409` with the
same `text/plain` body and a description that names its conflict.

Those shared responses declare a `text/plain` body. An operation whose server answers its refusals
as a MeshKit JSON error body - `{error, code, severity, probableCause, suggestedRemediation}`, as
Meshery Cloud does from its GitHub integration, invitation-write, invitation-acceptance,
badge-assignment and events-aggregate routes - references `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`,
`MeshkitError500` or `MeshkitError502` instead, which carry the `MeshkitError` schema as
`application/json`. The four design operations that reach GitHub use `MeshkitError403` and
`MeshkitError502` for those two refusals, and `registerConnection`/`updateConnection` use
`MeshkitError409`. `assignBadges` uses `MeshkitError403` and `MeshkitError409`. Existing contracts moved from `text/plain` or no declared body to the MeshKit JSON error body: the
`403` and `502` bodies of the four design operations - `refreshPatternFromSource`,
`updatePatternSource`, `importGithubRepository` and `getGithubRepositoryBranches` - the `400`, `403`
and `500` bodies of `createInvitation` and `updateInvitation` (plus `updateInvitation`'s `404`),
the `400`, `404` and `500` bodies of `deleteInvitation`, the `400`, `404` and `500` bodies of
`acceptInvitation`, and the `404` and `500` bodies of `getEventsAggregate` and
`getEventSummaryByUser`, whose `404` is Cloud's Provider Admin refusal, and the `403` bodies of
`v1beta3` `getWorkspaces` and `getWorkspaceById`.
Cloud's RTK clients JSON-parse error bodies, so a `text/plain` refusal surfaced as a
`PARSING_ERROR`. The rest were new responses: the connection `409`, the `getEventsAggregate` `403`,
the `deleteInvitation` `403`, the `assignBadges` `403` and `409`, the `403` (`MeshkitError403`)
responses of `v1beta1` `getWorkspaces` and `getWorkspaceById`, and the MeshKit refusals of the new `v1beta3/github` operations.
On `getWorkspaces`, `getWorkspaceById`, `getEnvironments`, and `getEnvironmentById` (`v1beta1` and
`v1beta3`), an organization the request names that does not exist, or that the caller is not a live
member of, answers `404` with the `OrganizationNotFoundError` body, `{"message": "Organization not
found"}` as `application/json`, which Meshery Cloud writes through echo's default error handler
(direct, live-team, or Provider Organization membership satisfies it; a holder of View All
Organizations may name any organization). The list reads reference `OrganizationNotFound`. The by-id
reads reference `OrganizationOrResourceNotFound`, which carries that JSON body beside the
`text/plain` body of an unknown workspace or environment. A `403` on these reads is never a
membership refusal. Deprecated `v1beta1` `getWorkspaces` and `getWorkspaceById`, which declare no
`orgId`, declare `MeshkitError403` for a permission refusal, such as a keychain-scoped token without
View Workspace. `getEnvironments`, `getEnvironmentById` (`v1beta1` and `v1beta3`) and `v1beta3`
`getWorkspaces` and `getWorkspaceById` take an `orgId` query that may be `all`, the scope of every
organization, which only a holder of View All Organizations may send. So do the organization-scoped
identity reads whose path organization Meshery Cloud lets be `all`: `getUsersForOrg`, `getUserKeys`,
`getTeams`, `getTeamById`, `listUsersNotInTeam`, `getAllRoles` and `getRoleKeychains` (`v1beta2`),
through the `orgIdOrAll` path parameter and the `OrganizationIdOrAll` schema in `v1alpha1/core`. The
writes on the same paths keep a UUID `orgId`: a write names one organization. All these reads
declare `PermissionOrAllOrganizationsScopeRefused`, whose
`application/json` body is one of two: the `MeshkitError` of a credential that may not make the call,
such as a keychain-scoped token, or the `AllOrganizationsScopeRefusedError` body, `{"message":
"user <email> lacks the permission to operate across all organizations"}`, which Meshery Cloud writes
through echo's default error handler for `orgId=all` from anyone else. The `v1beta3` `orgId` query and
the `v1beta2` `orgIdOrAll` path parameter of these reads are a UUID or the literal `all` (a `pattern`,
not `format: uuid`). `getWorkspaceById`, like `getWorkspaces`, follows the organization selector:
when its `orgId` and `X-Current-Orgid` are both sent they must name the same organization, and a
mismatch answers `400`. Deprecated `v1beta1/workspace` declares no `orgId` or
`X-Current-Orgid` selector parameters, so its descriptions refer to the active organization context;
`getEnvironments` and `getEnvironmentById` select the organization with the required `orgId` query
parameter alone (no `X-Current-Orgid`). For a live member, `getWorkspaceById`, `getEnvironmentById`, and the six workspace
sub-read `GET` operations (`getTeamsOfWorkspace`, `getEnvironmentsOfWorkspace`,
`getDesignsOfWorkspace`, `getProfilesOfWorkspace`, `getViewsOfWorkspace`, and
`getSchedulesOfWorkspace`) preserve their existing uniform `404` responses for a resource outside the
acting organization or an unknown one; the six workspace sub-read declarations are unchanged.
Every other error response keeps its plain-text body. Descriptions
name a MeshKit refusal by its meaning, never by its numeric `code`: codes
are the emitting service's internal allocation and are renumbered.

The `401` of a Meshery Cloud operation follows the server, not the construct. Cloud's
authentication middleware answers a missing or refused sign-in with the MeshKit body, so an
operation behind it references `MeshkitError401`. So does an operation that anyone may call but
that refuses an anonymous read of a private resource with the same body (`getPattern`, `getFilter`,
`getFilterFile`). An operation keeps another `401` when Cloud
answers it differently: a refused `X-Client-Key` (`{"message": ...}`, declared as
`ClientKeyUnauthorized`), the native token exchange and token introspection protocol endpoints,
operations Cloud never refuses for lack of a sign-in, and operations Cloud registers no reachable route for.
`validation/unauthorized_body_contract_test.go` lists those operations, each with its reason, and
fails when any other Cloud operation declares a `401` without `MeshkitError401`. Meshery Server
serves some of the same operations. It answers their `401` as `{"error": ...}` or a MeshKit body,
both of which the `MeshkitError` schema allows, except that its authentication middleware sends a
`401` with no body when the session's provider is not the enforced one.

Two generator constraints shape these `MeshkitError*` responses:

- Every `$ref` to a `v1beta2/core` schema generates a Go reference into the unversioned
  `models/core` package, which is generated from `v1alpha1/core`. `MeshkitError` is therefore
  mirrored, identically, in `v1alpha1/core`, as `MapObject` and `Endpoint` are.
- Inside `v1beta2/core`, the `MeshkitError*` responses write their schema `$ref` in the
  external form (`../../v1beta2/core/api.yml#/components/schemas/MeshkitError`). Written as a local
  `#/...` ref, a consumer that aliases the response would generate an unqualified `MeshkitError`
  its own package does not define.

`validation/github_integration_contract_test.go` (`TestMeshkitErrorContract`) pins both.

### Rate limiting (429)

`MeshkitError429` in `v1beta2/core` is the shared rate-limit response: the `MeshkitError` JSON
body plus a required `Retry-After` header carrying the integer number of seconds the caller must
wait before retrying. Reference it, through a `MeshkitError429` alias under the construct's own
`components/responses`, from every operation whose server applies a per-user rate limit. Layer5
Cloud rate-limits the posting-client route families per user, so every operation of the v1beta3
`claim`, `schedule`, `ledger`, `content_item`, `media_asset`, `mention_alias`, `event`, `profile`,
`provider_capability`, `blowhorn_desktop` constructs declare it, as do the desktop `registerConnection`,
`recordConnectionHeartbeat` and `deregisterDesktopConnection` connection operations. A client
that receives `429` waits `Retry-After` seconds and retries; it does not treat the response as a
refusal of the request itself. `validation/rate_limit_contract_test.go` pins the response and its
references.

## Resource grouping and path structure

Endpoints are grouped into logical categories under `/api`:

| Category prefix | Domain |
|---|---|
| `/api/identity/` | Users, orgs, roles, teams, invitations |
| `/api/integrations/` | Connections, environments, credentials |
| `/api/content/` | Designs, views, components, models |
| `/api/content-items` | Content items (kebab-case collection outside `/api/content/`; the deprecated `/api/content/pieces` alias is a Cloud routing concern, not in the schema) |
| `/api/entitlement/` | Plans, subscriptions, features |
| `/api/auth/` | Tokens, keychains, keys |
| `/api/system/` | Operational endpoints (database, version, session sync, adapters, meshsync, telemetry config, file IO, GraphQL transport) |

New endpoints must be placed in the appropriate category. Path segments must be kebab-case plural nouns matching the resource name.

### Declared paths are absolute - there is no implicit `/api` prefix

The path key in `api.yml` is the **complete path the server serves**, `/api` included. Nothing in
the bundler, the Go generator, or the RTK generator prepends a prefix at build time: whatever the
key says is verbatim what the generated client requests.

Getting this wrong does not fail the build and does not fail schema validation. It produces a
generated client that compiles, type-checks, and 404/405s at runtime against every environment.
That is exactly how `meshery/schemas#1123` happened - the v1beta3 event write operations were
declared as `/events*` while meshery-cloud serves them under `/api/events*`, so once meshery-cloud
switched from its hand-authored endpoint to the generated `useCreateEventMutation`, every
`create_session` audit event silently 405'd for three weeks.

Before adding or editing a path, confirm the served route in the consumer. In meshery-cloud, Echo
groups supply the prefix, so the registration line alone is not the served path:

```go
authedAPI := s.e.Group("/api")        // every route below is served under /api
authedAPI.POST("/events", ...)        // served path: /api/events
s.e.POST("/user/schedules", ...)      // served path: /user/schedules - no group, no prefix
```

`make consumer-audit` cross-checks declared paths against the routes it parses out of the consumer
repos. A path declared with the wrong prefix shows up on **both** sides of that report - as
`Spec only (no handlers)` for the path you declared, and as `Handler only (no spec)` for the path
the server actually serves. Two entries that differ only by a leading `/api` are that defect, not
two unrelated gaps.

`/api` is the convention for the authenticated API surface, but it is not universal. The
`schedule` construct's `/user/schedules` paths are declared without it because the server
genuinely registers them on the bare router outside the `/api` group. Match the server; do not
add `/api` reflexively.

Most `/api/system/` operations are Meshery-only (`x-internal: ["meshery"]`); they act on the running Meshery server instance itself rather than on a user-facing logical construct. Existing shared exceptions must be annotated truthfully, such as public version metadata exposed by both Meshery and Meshery Cloud. Some pre-existing `/api/system/*` paths use singular nouns (e.g. `/api/system/database`) and embed verbs (e.g. `/api/system/database/reset`); these predate the canonical kebab-case-plural convention and are documented as-implemented. New `/api/system/*` paths should still follow the canonical conventions.

### Event mutations during the Meshery Server migration

The v1beta3 event creation, deletion, and single/bulk status-update operations
at `/api/events*` are Cloud-only. Other operations retain their declared
providers, including the shared `markAllEventsRead` operation. Meshery Server
serves its mutations at `/api/system/events*`, with different bulk-delete
semantics and empty delete/status success responses. Until those server contracts are
defined separately, Meshery consumers must keep their local mutation endpoints;
the Cloud operations must not be generated into `mesheryApi` and collide with
them. See [#1134](https://github.com/meshery/schemas/issues/1134). The related
read and configuration operations are a separate migration tracked in
[#1172](https://github.com/meshery/schemas/pull/1172).
[Provider regression coverage](../tests/event-mutation-providers.test.js) checks
the filtered bundles and generated RTK endpoint definitions.

### A construct is an RTK cache-tag boundary

The path prefix says which area serves an operation; the construct an operation is declared in
decides which RTK Query cache it joins. The bundler prefixes every operation tag with its
construct's `info.title` (`prefixTags` in `build/bundle-openapi.js`), so a `designs` tag in the
`Design` construct becomes the `Design_designs` cache tag, and the generated hooks provide and
invalidate only that prefixed tag. Constructs with different titles therefore never share a cache
tag, whatever their operations are tagged.

So declare an operation in the construct whose cache it must stay coherent with, even when its
path lives under another category. The GitHub import operations of the v1beta3 design construct
are the worked example: `getGithubImportedDesigns` and `importGithubRepository` are served under
`/api/integrations/github/`, but they list and write designs, so they are declared in
`v1beta3/design` with the `designs` tag. An import, a `refreshPatternFromSource` or an
`updatePatternSource` (source remap) then refetches every design list, and a `deletePattern`
refetches the imported-designs inventory, with no consumer-side tag wiring.

The tag picks the cache within a construct, so an operation that must stay out of it takes its own
tag. `getGithubRepositoryBranches` sits beside the import operations in `v1beta3/design` but reads
only GitHub, so it is tagged `github` (`Design_github`): a design write does not refetch the branch
list. `validation/design_github_import_contract_test.go` pins each operation's tag. The same
holds in reverse for a write that must not refetch a read: `v1beta3/oauth_consent_request` tags
its accept and reject decisions `oauthConsentDecisions`, apart from the read's
`oauthConsentRequests`, because a decision consumes the single-use challenge and a refetch of the
read would only answer `404` (see [the contract](oauth-consent-request-contract.md)).

The GitHub integration operations that touch no design - the connection status, an installation's
repositories, a repository's file tree, the Kanvas workflow check and install, the JSON install-start
(`getGithubAppInstallation`) and the two browser navigations of the authorization trip - are declared in their own `v1beta3/github` construct, so
they share the `GitHub_github` tag: a workflow install refetches the status, repository and tree
reads, and no design write refetches any of them. `validation/github_integration_contract_test.go`
pins them.

## Route ownership across versions

Every version of a construct is bundled and merged into one cloud spec, so one
route can be declared by two versions of the same construct. Use this only to
move a route to a later version:

- The owning operation sets `x-supersedes: <older version>` (for example
  `x-supersedes: v1beta2`) and keeps the same `operationId`, method and path. It
  may use `$ref` in its `api.yml`: `bundleSchema` dereferences each version
  before the merge, and the merge fails if the bundled owner still holds a
  `$ref`. Component names are shared across the versions of one construct, so an
  owned body that kept a `$ref` would resolve through a name another version may
  overwrite.
- The older version keeps its declaration, unchanged, for its own per-version
  bundle and generated types.
- `build/bundle-openapi.js` keeps the owner's declaration in the merged spec.
  The collision resolves only when both declarations belong to the same
  construct (same title), the owner names exactly the other declaration's
  version, the superseded declaration carries no `x-supersedes` (ownership does
  not chain), their `operationId`s match, and their `x-internal` targets match as
  sets. The route declaration resolves the same way in either merge order.
- The owner's `x-supersedes` must name a declaration of the same route (same
  construct, method and path). If the named version declares no such route, the
  merge fails with `x-supersedes names no declaration`, after all specs are
  merged, so merge order does not matter. An owner whose `x-supersedes` does not
  name a strictly older construct version (its own version, a newer one, or a
  string that is not a construct version) fails the merge with
  `which is not older than`. Versions order by major, then alpha, beta and GA,
  then number (`v1beta3` is older than `v1`).
- The bundler owns and checks this rule. The endpoint index behind the consumer
  audit (`validation/endpoint_index.go`) has no ownership logic: it walks each
  construct's latest non-deprecated version, so it indexes the owner's
  declaration once while the owner is that latest version, and the superseded
  declaration of an older version is never indexed beside it.
  `TestEndpointIndexIndexesEverySupersedingOwnerOnce` checks every owner in the
  tree against the index.
- Any other duplicate fails the merge with `Duplicate path operation during merge`.
- Component names are not versioned. Two versions of one construct that define
  the same component name overwrite each other in the merged `components`, and
  the last one merged wins. Packages merge in lexically sorted directory order,
  which is not version order (`v1beta10` sorts before `v1beta2`) and only
  happens to put the newest version last in today's tree. An owned operation
  does not depend on this, because its body is inlined.
- `x-supersedes` stays in the merged output, as `x-internal` does.

```yaml
  /api/identity/users/preferences:
    put:
      x-internal: ["cloud"]
      x-supersedes: v1beta2
      operationId: updateUserPreferences
```

See [`docs/agent-approval-preference.md`](agent-approval-preference.md#where-the-route-is-declared)
for the routes that use this rule (`updateUserPreferences` and `getUser`). An
owned operation that carries `x-mcp` carries it on the owning declaration only:
the hosted MCP tool list allows one annotation per `operationId`.

## GitHub integration: verified installations

Every Meshery Cloud GitHub integration operation acts only through the caller's own verified GitHub
App installations - the installations GitHub lists for the caller's own GitHub account when they
authorize the App, which the server stores on the caller's GitHub connection
(`GithubConnectionMetadata` in `v1beta3/github`). The contract that follows from it:

- A repository or installation the caller cannot reach that way is refused with one uniform `403`,
  whether the App is not installed on the repository's account or is installed there for someone
  else, so no route reveals where the App is installed. A distinct `403`, whose MeshKit
  error says the connection must be re-authorized, means the connection predates verification.
- The authorization trip starts at `startGithubAuthorization` or, for JSON clients, `getGithubAppInstallation`, which each issue a single-use state the callback
  (`githubAppCallback`) must present (`GET /api/integrations/github/authorize?flow=install|authorize`
  for the former); the UI never links to GitHub directly. The authorize and callback operations are
  browser navigations answering `302`, not data calls. The callback's `installation_id` and
  `setup_action` query parameters keep GitHub's names, the one deliberate exception to camelCase
  query parameters in the construct.
- Clients that cannot follow a browser redirect, such as Kanvas calling through Meshery Server's
  extension proxy, start the install with `getGithubAppInstallation` (`GET
  /api/integrations/github/app`), which returns `{installUrl, appSlug}` as JSON and answers `503`
  when no GitHub App is configured. Its optional `returnTo` (a relative path, at most 2048
  characters) is stored with the single-use state; a successful `githubAppCallback` redirects to it
  on a Meshery Server origin Cloud already trusts for the caller, and Cloud refuses an absolute,
  protocol-relative or backslash path with `400`. Without it the callback lands in Cloud's wizard,
  and a popup client polls `getConnections` (`kind=github`) instead. The state is single-use and
  expires, so a client requests a new URL for each install attempt and never reuses a cached one;
  the answer is `Cache-Control: no-store`, and `502` means GitHub could not be reached while `503`
  means no App is configured.
- `getGithubInstallationRepositories` returns the camelCase `GithubRepositoryPage` (`totalCount`,
  `repositories[]` of `id`, `name`, `fullName`, `private`, `defaultBranch`, `htmlUrl`,
  `ownerLogin`), not GitHub's snake_case answer; Cloud projects it.
- `registerConnection` and `updateConnection` refuse with a `409` MeshKit error a write
  that would give a connection the GitHub App connection's identity (name `GitHub App`, sub_type
  `git`), and an edit of that connection cannot set or erase its server-written installation keys
  (`patchConnectionMetadata`, not yet served, refuses writes to them with `409`; rollout is tracked in meshery/meshery#27712).

## Connection registration conflicts

`registerConnection` answers `409` with a MeshKit error when a Kubernetes or Meshery connection is deleted
after a re-register read it and before it wrote. The delete stands (Meshery Cloud: `meshery_cloud-4116`); a
Kubernetes credential saved by an earlier step may remain. Registering again revives the connection into the
acting organization.

## Google Drive account connections

`v1beta3/connection` declares the Cloud browser flow that connects a Google
Drive account. Both operations are browser navigations answering `302`, not
data calls, and are Cloud-only (`x-internal: [cloud]`).

- `startGDriveAuthorization` (`GET /api/integrations/gdrive/authorize`) issues
  a single-use state bound to the signed-in user, the acting organization and
  the request host, then redirects to Google with PKCE. An optional `scope`
  query may add allowlisted scopes; the server always requests `drive.file`,
  `openid` and `email`. An unknown scope, or a missing host, redirects to the
  return path with `gdriveError=authorization-failed` and does not call Google.
  When the Drive OAuth client is not configured, the reason is
  `authorization-unavailable`.
- An optional `returnTo` query names the page the browser comes back to, a
  same-site path with any query of its own. Without one, or when Cloud refuses
  it as unsafe (for example another site, a sign-in page or a static image),
  the return path is `/spaces/integrations`. Cloud seals it in the state, so the
  callback cannot be steered elsewhere.
- The `redirect_uri` sent to Google is the request host plus
  `/api/integrations/gdrive/callback` when that host is a served Cloud host
  (the canonical host, a product Cloud host, or a registered custom domain);
  otherwise it is the configured fallback redirect URL. The code exchange uses
  the same URI.
- `handleGDriveCallback` (`GET /api/integrations/gdrive/callback`) is Google's
  return. It redeems the state for this user, organization and host before
  exchanging the code. A missing, expired, reused or foreign `state`, a state
  issued to another user or organization, or a state issued for another host,
  is `gdriveError=authorization-stale`. The state is consumed on the first
  redemption attempt, so a later retry with the original user also answers
  `authorization-stale`. Google's `error` query parameter (Google's name) or a
  missing `code` is `authorization-failed` after a valid state is redeemed.
- Every completed attempt redirects to the return path with `kind=gdrive`, and
  `connectionId=<connectionId>&gdriveConnected=1` on success or
  `gdriveError=<reason>` on failure (`GDriveCallbackLanding`). The path keeps
  its own query, except that earlier outcome keys are replaced. A callback that
  cannot redeem its state, or cannot name an organization, returns to
  `/spaces/integrations`. That query is the per-attempt result; there is no
  separate status poll. An attempt started from a
  [connect address](#connecting-from-a-client-with-no-browser-session) is the
  exception: it ends on a page that needs no session.
- On `/spaces/integrations`, `kind=gdrive` opens the Google Drive connections
  list, `connectionId` highlights that row, and the outcome is reported once.
  Another return path receives the same keys and shows only what it reads.
  `/connect/gdrive` is no longer a landing: it forwards an old address to
  `/spaces/integrations`, renaming its `id` to `connectionId`.
- An unauthenticated caller is `401`. A guest (anonymous) session is a MeshKit
  `403`. Completing the callback is a browser navigation and needs the same
  user and host as the start, typically via the session cookie on that host. An
  attempt started from a connect address is the exception: Google's return needs
  no session, and whatever session the browser holds is ignored.

### Connecting from a client with no browser session

A client that signs in with an API token, such as a desktop app, opens Google in
a browser that may hold no Cloud session, so it cannot open
`startGDriveAuthorization` there. It needs no operation or property of its own:
the connect address travels in the free-form `metadata` of a `gdrive`
connection. This is Meshery Cloud behavior.

- The client calls `registerConnection` with kind `gdrive` and status
  `registered`, authenticated with its token. The `201` connection carries
  `metadata.connectUrl`: a single-use Cloud address, valid for about 60 seconds,
  bound to the user and the organization. The token never goes into it.
- Cloud returns `metadata.connectUrl` only in that answer. It never stores it on
  the connection or returns it from a read, because other people who can view
  the connection must not be able to use it.
- The address opens Cloud's confirm page, `GET /api/integrations/gdrive/connect`.
  It needs no session and names the account and organization that will receive
  the Drive, with a Continue button. Nothing goes to Google before Continue.
  Anyone can be sent a connect address, so without that page they could connect
  their own Drive to the sender's account without knowing it.
- Google's return needs no session for such an attempt. Cloud stores the tokens
  on the registered connection, or on the user's existing connection for that
  Google account (see the last bullet), and shows its own result page, which
  needs no session, instead of redirecting to a return path. A client must not
  assume the registered connection ends up holding the tokens.
- A user has at most one unfinished connection of this kind in an organization.
  A new call removes the earlier one, so its address stops working. Cloud also
  removes it when the attempt fails, or is abandoned: the address expires
  unused, or the person stops at the confirm page or at Google and the attempt
  expires.
- When the user already has a connected `gdrive` connection for that Google
  account in the organization, Cloud stores the tokens there and removes the
  unfinished one.

## LinkedIn account connections

`v1beta3/connection` declares the same shape of Cloud browser flow for LinkedIn
(`startLinkedInAuthorization`, `handleLinkedInCallback`) plus
`disconnectLinkedIn`. The authorize and callback operations behave as the Drive
ones do: a single-use state bound to the user, organization and host, a sealed
same-site `returnTo`, and a `302` to the return path with the
`LinkedInCallbackLanding` keys. LinkedIn offers no PKCE, so Cloud holds the
client secret and exchanges the code itself, and keeps any refresh token LinkedIn
issues. A client with no browser session uses a connect address, as below.
`disconnectLinkedIn` takes an optional `expectedFingerprint` so a retried call
cannot end a sign-in made after it. See
[`linkedin-connection-contract.md`](linkedin-connection-contract.md#disconnecting-one-sign-in).

### Connecting LinkedIn from a client with no browser session

A client that signs in with an API token, such as a desktop app, cannot open
`startLinkedInAuthorization` in a browser that holds no Cloud session. As for
[Drive](#connecting-from-a-client-with-no-browser-session), the connect address
travels in the free-form `metadata` of a `linkedin` connection of sub-type
`oauth`. This is Meshery Cloud behavior.

- The client calls `registerConnection` with kind `linkedin`, sub-type `oauth`,
  type `platform` and status `registered`, with no credential. The `201`
  connection carries `metadata.connectUrl`: a single-use Cloud address, valid
  for about 60 seconds, bound to the user and the organization. The token never
  goes into it. Cloud returns it only in that answer and never stores it or
  returns it from a read.
- The address opens Cloud's confirm page, which needs no session and names the
  account and organization that will receive the LinkedIn account, with a
  Continue button. Nothing goes to LinkedIn before Continue.
- LinkedIn's return needs no session for such an attempt. Cloud stores the
  credential on the connection the placeholder's `metadata.connectionId` names, else
  on the registered connection, or on the user's existing `oauth` connection for that
  LinkedIn member (removing the unfinished one only when the credential lands on a connection other than
  the registered one), and shows its
  own result page instead of redirecting to a return path. A client must not
  assume the registered connection ends up holding the credential.
- The placeholder may carry `metadata.requestedGrants` (what the connect address
  requests, else the grants the named connection holds, else `posting`, because only a posting sign-in fills a connection that holds no credential; the grants it held when it was disconnected stay in `metadata.lastGrants` for the client to name afterwards; an empty, repeated or unknown value is a `400`) and
  `metadata.connectionId` (the caller's own `oauth` connection, else `409`), so a
  widening lands on the connection the person has. A placeholder whose grants include
  `ownFigures` or `pages` must name a connection that holds a credential carrying a
  `memberEmailDigest` (a disconnected connection holds none until a posting sign-in fills it); otherwise it is a `409`,
  because the sign-in could not be stored.
- A user has at most one unfinished connection of this kind in an organization.
  A new call removes the earlier one, so its address stops working. Cloud also
  removes it when the attempt fails or is abandoned.
- A registration of this kind and sub-type with another status, or with a
  credential, is a `409`.

## Account-held sign-in connections (YouTube)

A YouTube connection signs in once through one Google application Blowhorn
owns, and Meshery Cloud (the account service) holds the refresh token and the
application's client secret. A client never receives either: it asks for a
short-lived access token when it needs one. The shapes are named
`HeldSignIn...` and the scope enum `YouTubeReadOnlyScope`, so the next platform
that signs in this way adds its own paths and scope enum and reuses the rest.
The contract is [`youtube-connection-contract.md`](youtube-connection-contract.md).

- `startYouTubeAuthorization` (`GET /api/integrations/youtube/authorize`) and
  `handleYouTubeCallback` (`GET /api/integrations/youtube/callback`) are browser
  navigations answering `302`, with the Drive flow's state, sealed `returnTo`
  and landing keys, except that the landing keys are `kind`, `connectionId`,
  `signInConnected` and `signInError` (`HeldSignInCallbackLanding`).
- `getYouTubeSignIn` (`GET /api/integrations/youtube/{connectionId}`) reads the
  state, `issueYouTubeAccessToken` (`POST .../access-token`) mints the token
  and `revokeYouTubeSignIn` (`POST .../revoke`) ends the sign-in, asking Google to revoke the grant only when no other live YouTube connection of any person holds the channel.
- No response carries the refresh token or the client secret.

### Connecting YouTube from a client with no browser session

A desktop app or command line signed in with an API token has no Cloud browser
session to run `startYouTubeAuthorization`. It uses the connect address, as for
[LinkedIn](#connecting-linkedin-from-a-client-with-no-browser-session):

- The client calls `registerConnection` with kind `youtube`, sub-type `oauth`
  and status `registered`, with no credential. The `201` carries
  `metadata.connectUrl`, a single-use Cloud address valid for about 60 seconds,
  bound to the user and the organization. Cloud returns it only in that answer
  and never stores it or returns it from a read.
- The address opens Cloud's confirm page, which needs no session and names the
  account and organization that will receive the YouTube channel, with a
  Continue button. Nothing goes to Google before Continue.
- Google's return needs no session for such an attempt. Cloud stores the
  sign-in on the registered connection, or on the user's existing `oauth`
  connection for that channel (removing the unfinished one), and shows its own
  result page instead of redirecting to a return path.
- A user has at most one unfinished connection of this kind in an organization;
  a new call removes the earlier one. A registration of this kind and sub-type
  with another status, or with a credential, is a `409`.

## Native client sign-in (loopback + PKCE)

Local native clients (CLIs, desktop agents) sign in with the RFC 8252 loopback
pattern bound by RFC 7636 PKCE, defined in `v1beta3/token`:

1. `GET /api/identity/native/authorize` requires the session cookie of a
   signed-in user and the Create Token permission. It validates `clientName`,
   `port`, `codeChallenge`, `codeChallengeMethod=S256` and `state`. Optional
   `client` and `clientVersion` name the client application and its version;
   when that version is below the provider minimum, an update page is rendered
   with `426` and nothing is issued. Otherwise the call stores a single-use
   code (60 second TTL) bound to the user, client name and challenge, then
   redirects to `http://127.0.0.1:{port}/callback?code=...&state=...`. The
   redirect host is always the 127.0.0.1 literal; no token or cookie is in the
   redirect, and no consent page is shown.
2. The client calls `POST /api/identity/native/token` with `code` and
   `codeVerifier`. The code is consumed on the first redemption attempt; on a
   verifier match an API token is minted with `name` and `purpose` set to the
   client name.

The construct is client-agnostic: no client is named in the schema.

## Token revocation, introspection and sign-out

`v1beta3/token` also defines three routes Meshery Cloud serves on its bare router, so their
declared paths carry no `/api` prefix:

- `POST /revoke` (`revokeToken`) revokes an OAuth access or refresh token issued by the identity
  provider, or a user-created API token (the envelope `generateToken` returns, or the bare JWT inside
  it). The body is a `TokenPayload`; possessing the token is the credential (`security: []`). A
  user-created API token whose signature verifies is retired for its owner, as `deleteUserToken`
  does, and stops authenticating immediately. A token issued to a third-party OAuth client ends that
  user's whole grant to that client. Any other token is forwarded to the OAuth2 server's RFC 7009
  revocation endpoint, which revokes that token and the tokens issued alongside it from the same
  authorization. An unknown, anonymous or already-revoked
  token is a no-op that answers `200`. A `200` clears the session cookie. A `503` means signing keys or the token store
  could not be read, or the OAuth2 server could not be asked who the token belongs to, so the token
  was not revoked; the caller should retry. A `500` means the revocation call itself failed: the
  OAuth2 server's revocation returned an error response or could not be reached.
- `POST /introspect` (`introspectToken`) answers `200` when an access token is authentic, unexpired,
  not revoked and valid for the protected resource asking, with a `TokenIntrospection` body that
  carries `aud` - the RFC 8707 resource identifiers the token is bound to - and the other RFC 7662
  members (single-word names as in RFC 7662, `clientId` and `tokenType` in camelCase).
  The body is a `TokenIntrospectionPayload`: `token`, and an optional `resource` naming the
  protected resource asking; omitted, it is the REST API. The server is the single decider: a
  token it issued to its own first-party clients (a personal API token, a native sign-in token, a
  first-party sign-in session) is valid for every protected resource it issues tokens for, while a
  token issued to a third-party OAuth client is valid only for a resource its `aud` names. An
  inactive or refused token is a `401`, not RFC 7662 section 2.2's `200` with `active: false`: this
  is the server's status API, and existing callers read only the status. A `401` means
  the signature or expiry check failed, the token was revoked, or its audience does not include the
  resource. A `400` means the body is malformed, `token` is missing or empty, or `resource` is not a
  protected resource the server issues tokens for (`invalid_target`). A `503` means signing keys or
  revocation status are temporarily unavailable: the token is refused, but the caller should retry
  rather than sign the user out. Callers that read only the status code are unaffected by the body.
  A caller that sends `resource` takes the `200` as the decision and must not re-derive it from
  `aud`, which is `[]` for a first-party token valid everywhere; it must refuse a `200` with no body,
  which a server predating `resource` returns for any valid token.
- `GET /logout` (`logoutUser`) is a browser navigation identified by the `session_cookie` and
  `provider_token` cookies (the `sessionCookie` and `providerTokenCookie` security schemes). It ends
  the identity provider session, revokes the OAuth tokens in `provider_token`, clears every session
  cookie on every outcome and redirects to `/login`: `303` on the canonical host (also on failure for
  a browser document navigation), `302` on an organization custom domain where sign-out is
  best-effort, and an empty `500` when the identity provider failed for any other caller. On the
  canonical host a complete sign-out needs both cookies - `session_cookie` lets the identity provider
  end its session and `provider_token` carries the OAuth tokens to revoke. With only `session_cookie`,
  the identity provider session ends but no OAuth tokens are revoked, and the answer is the success
  `303`. With only `provider_token`, the identity provider cannot start its logout flow, so the OAuth
  tokens are still revoked but the answer is the failure one - `303` for a browser document
  navigation, an empty `500` otherwise. Cookies are cleared either way. On an organization custom
  domain the user is identified from `provider_token`.

## OAuth consent requests

`v1beta3/oauth_consent_request` is the consent page's API, under `/api/identity/oauth/consent-requests`.
`getOauthConsentRequest` reads a pending request by the required `consentChallenge` query parameter
(a query parameter because identity provider challenges are long opaque strings), and
`acceptOauthConsentRequest` and `rejectOauthConsentRequest` (`POST .../accept`, `POST .../reject`,
body `OauthConsentDecisionPayload`) decide it, answering the `redirectTo` the browser must navigate
to. Only the signed-in user the challenge was issued for may read or decide it (`403` otherwise), a
challenge is single use (`404` once decided or expired), an accept grants only what the client
requested, and `client.verified` marks trust without blocking. `client.redirectHosts` (hosts of
http and https redirects, with an optional `:port`) and `client.appSchemes` (schemes of every other
redirect) are separate lists, so an app is never shown as a host. A `503` on a decision means the
outcome is unknown: a retry that answers `404` means the challenge was already decided. Full contract:
[`oauth-consent-request-contract.md`](oauth-consent-request-contract.md).

## Schedules and claims

`v1beta3/schedule` serves organization schedules at `/api/schedules`, linked to workspaces through
`/api/workspaces/{workspaceId}/schedules[/{scheduleId}]`. A schedule is a job: an `action` with
a typed target (`targetType`, `targetId`) and `params`, a due time, an optional `recurrence`
(empty, `once`, `none`, `hourly`, `daily`, `weekly`, `monthly` or `every:<minutes>`) kept in an
IANA `timezone`, an owner (`createdBy`), a retry budget and a `status` (`pending`,
`scheduled`, `assigned`, `claimed`, `running`, `retrying`, `completed`, `failed`, `cancelled`).
The per-user `/user/schedules` routes of `v1beta2/schedule` remain as a deprecated alias for
Meshery Server's persist-schedules capability. The `action` is one of the schedulable commands
(`ScheduleAction`), `params` has a typed layout whose `rowNumber` the server assigns, `dryRun`
rehearses every run, and a client cancels with `status` `cancelled` (Cancel schedule key), never
with a delete. Full contract: [`schedule-contract.md`](schedule-contract.md).

Workers take a schedule through a **claim**, the generic `v1beta3/claim` construct: a time-bound
hold by one connection (`claimantConnectionId`, on behalf of the session user
`claimantUserId`) on one resource (`resourceType`, `resourceId`), with `claimedAt`,
`expiresAt`, `renewedAt`, `status` (`active`, `released`, `expired`) and, once released, an
`outcome`. Released and expired claims are kept as history ([claim contract](claim-contract.md)). A
schedule is claimed at `POST /api/claims` with `resourceType` `schedule` (or created and claimed
in one transaction at `POST /api/schedules/claims`), and renewed and released at
`/api/claims/{claimId}/renew` and `/release`. The schedule carries its
live claim as the read-only `claim` field. Releasing a schedule's claim records the run's outcome
on the schedule in the same transaction (`lastRunAt`, `lastError`, `status`, `retryCount`,
`nextRunAt`), and deleting a schedule expires its live claim. A computer's claim on an `account` schedule answers `409` until its `fallbackWaitMinutes` have passed (no wait applies with the organization's `hostedRuns` switch off, no live runner connection of the owner, the plan does not grant the feature for the action, or a daily or at-once cap is spent); a hosted runner's claim is taken only by `takeRunnerRuns`. `GET /api/schedules/{scheduleId}`
answers an `ETag`; send it as `If-Match` on `PUT` to make the update conditional (412 when stale).
The rules a consumer must enforce:

- The race is decided server-side in one statement; of two racing claimants exactly one wins.
- Only the holding connection renews, and a `runner` connection's claim is never extended
  (renewing it answers 409). The holder (from any of its connections) or a member holding
  "Release claims of other members" releases; anyone else gets 409 and the claim is never taken back.
- A claim past `expiresAt` reads as `expired` and the resource is claimable again; at most one claim
  per resource is active in an organization.
- An `updateOrg` or `patchOrgPreferences` write that changes `schedulePause` requires organization
  admin; a write from anyone else that changes it is refused with 403. Omitting `schedulePause`
  from a preferences write keeps the current pause unchanged. Lifting it (`paused` false) clears
  `reason`, `pausedAt` and `pausedBy`, so a stored `paused` false never carries a stale pause.
- Pause state is data, never a path segment: a schedule is paused or resumed by setting `paused`
  (and optionally `pauseReason`) on `PUT /api/schedules/{scheduleId}`, and the organization-wide
  pause is set or lifted by updating the organization's preferences, or alone through the
  sub-resource `PUT /api/identity/orgs/{orgId}/schedule-pause` (`updateOrgSchedulePause`, gated by
  its own permission key so an OAuth scope can carry it). The organization-wide stop is the
  sub-resource `PUT /api/identity/orgs/{orgId}/schedule-stop` (`updateOrgScheduleStop`); both
  have a matching GET (see [`schedule-pause-contract.md`](schedule-pause-contract.md)). There
  are no `/pause`, `/resume` or `/stop` routes.
- To change one preference member without resending the others, use
  `PATCH /api/identity/orgs/{orgId}/preferences` (`PreferencesPatchPayload`): a present member
  replaces that member, an omitted one stays unchanged. Send the `ETag` from the preferences read
  back as `If-Match` to make the write conditional (412 when the preferences changed since).
- On schedule payloads, the claim, `pausedAt`, `pausedBy`, `lastRunAt`, `lastError`,
  `lastOutcome`, `lastOutcomeEventId`, `createdByClient`, `params.rowNumber`,
  `organizationId` and the timestamps are server-managed and refused as unknown fields
  (`SchedulePayload` is closed). A
  schedule payload accepts `status` only as `pending`, `scheduled` or `cancelled`, so the
  claim-set statuses are rejected. Organization preference writes use the closed
  `PreferencesPayload` (or the closed `PreferencesPatchPayload` on PATCH), whose `schedulePause` is
  `SchedulePausePayload` (`paused` required, `reason` only): an echoed `pausedAt` or `pausedBy` is
  refused with 400.
- Servers MUST omit `preferences.schedulePause` from the unauthenticated `getOrgByDomain` response.

`v1beta3/job_lease` was removed in favour of these two constructs; no consumer served or called it.

## Desktop app connections

A desktop app install registers as a connection of kind `desktop`, using the
registration, heartbeat and deregistration routes under
`/api/integrations/connections`. The request and response contract, including
the deduplication key, organization handling and `lastSeenAt` semantics, is
owned by `schemas/constructs/v1beta3/connection/api.yml` and
`DesktopConnectionMetadata` there.

## Blowhorn desktop aggregate reads

`v1beta3/blowhorn_desktop` serves the Blowhorn desktop three additive,
read-only reads: `getBlowhornDesktopShell` (`GET /api/blowhorn/desktop/shell`)
answers the session organization's preferences, schedule stop, visible
profiles with their accounts, members, counts and a revision token in one
call; `listBlowhornDesktopActivity` (`GET /api/blowhorn/desktop/activity`)
answers cursor pages of the posts or routines view with each row's schedule
and live claim embedded; `getBlowhornDesktopRevision` (`GET
/api/blowhorn/desktop/revision`) answers the revision token alone. Embedded
objects are the existing constructs by `$ref`, a part the caller lacks the
key for is left out and named in `withheld`, and no answer carries a secret.
Full contract: [`blowhorn-desktop-contract.md`](blowhorn-desktop-contract.md).

## Provider capabilities document

`GET /{version}/capabilities` (`v1beta3/provider_capability`) is the first
call a native client makes after it authenticates. Besides the provider's
features and their endpoints, it carries `contractVersion` (`MAJOR.MINOR`;
a client refuses a different major; 1.1 added `compatibility` and `session`,
1.2 added `permissionKeys` to `session`; 1.3 added `usageEndpoint`, the path
of the anonymous link click counts route; 1.4 added `analyticsWriteWindow`, the
first and last day the analytics history writes accept
([`analytics-history-contract.md`](analytics-history-contract.md#the-write-window));
1.5 adds no field to the document: it says that `upsertMetricDaily` accepts
and stores a daily row's `readWith`
([`analytics-history-contract.md`](analytics-history-contract.md#which-credential-read-a-day));
`diagnosticsEndpoint` and
`supportEndpoint` name the anonymous diagnostics and support routes under
1.2) and, on an authenticated request that
sends `X-Current-Orgid`, `membership { organizationId, bound }`. The three
cases stay distinguishable: no `contractVersion` means an older provider, no
`membership` means the request was not authenticated or named no
organization, and `bound: false` means the caller is signed in but not a live
member. A client that sends `client` also receives `compatibility`, whether
its `{version}` meets the provider's minimum for that client; an outdated
client still gets `200` with `compatible: false` and must update before it
registers or keeps a connection alive. An authenticated request also receives
`session` (the caller's roles, plan and entitlements, and the organization's
plan, entitlements, permission keys and device usage for a live member of
`X-Current-Orgid`). `permissionKeys` (up to 1000 unique UUIDs) is present only
when the caller is a live member of that organization (`bound: true`). For a
keychain-scoped token, it is the effective intersection of keys, so actions the
token cannot perform are not displayed. An empty array indicates the caller holds
no keys in that organization; an absent property indicates not reported (e.g. an
older provider or when no organization is named); clients must not read absent as
empty. A client reads paths from `capabilities` instead of hard-coding them, and
does not use a separate health endpoint.

## Hosted MCP tools, requests and idempotent creates

An operation becomes a tool of the hosted MCP server with the operation-level
`x-mcp` extension (`expose` and the OAuth `scope`, plus an optional `title`,
`description`, `outputSchema` projection and the `destructive`, `idempotent`
and `openWorld` hints where the method's default is wrong). The tool name is
the `operationId`. Rule 48 of `make validate-schemas` enforces the contract, and a
scope is a keychain. Full contract:
[`mcp-operation-contract.md`](mcp-operation-contract.md).

- Every `x-mcp` operation accepts the optional `X-Current-Orgid` header, the
  shared `currentOrgId` parameter in `v1beta2/core/api.yml`.
- The content item tools (`insertContentItem`, `updateContentItem`,
  `updateContentItemFields`, `retractContentItem`) and the media asset uploads
  (`createMediaAsset`, `completeMediaAsset`) are the `x-mcp` writes
  (`content:write`). The content writes follow the two-gate rule (an item
  posts once marked ready and not held; whether a write is held
  follows the plan and the writer's key), never approve, and retract instead of deleting; see
  [`mcp-operation-contract.md`](mcp-operation-contract.md) and
  [`content-item-contract.md`](content-item-contract.md).
- A merge that changes some fields of a resource and keeps the rest is a `PUT`
  on a `fields` sub-resource (`PUT /api/content-items/{contentItemId}/fields`)
  when the resource's main `PUT` replaces, so no operation means two things
  and no hosted tool is a `PATCH`.
- A read whose HTTP response carries fields a model must not see (personal
  data, an invitation id, owner details) names an `outputSchema`: a component
  schema of its own `api.yml` that the hosted server projects the result onto.
  The HTTP response is unchanged.
- A create that is safe to retry takes the optional `Idempotency-Key` header
  (the shared `idempotencyKey` parameter): within 24 hours the same key and the
  same request hash return the stored response, a different hash answers
  `422`, and a retry that arrives while the first request is still in flight
  answers `409` with the body `code` `idempotency_key_in_flight`. An in-flight
  claim expires after the same 24 hours. `insertContentItem` and
  `createSchedule` take it.
- A call that needs an acting organization, where the caller named none and
  more than one of the caller's live organizations qualifies, answers `409`
  with the body `code` `organization_selection_required` and a `choices` list
  (`OrganizationSelectionRequiredError`, shared as the
  `OrganizationSelectionRequired` response in `v1beta2/core`), beside the
  in-flight body above. A missing organization is never `401`. Resolution
  order and body: [`mcp-operation-contract.md`](mcp-operation-contract.md#the-organization-selector).
- `v1beta3/request` is the one generic request-for-a-decision construct:
  `listRequests`, `getRequest`, `approveRequest`, `denyRequest`, with
  `approve` and `deny` as POST action sub-resources like the claim routes.
  Reading them is a tool (`approvals:read`); deciding is a human act and
  never a tool. Full contract:
  [`request-contract.md`](request-contract.md).

## Media assets

`v1beta3/media_asset` stores image and video files so a content item can post
a file with no link. `createMediaAsset` (`POST /api/media-assets`) answers a
`pending` asset and a short-lived upload URL. The client `PUT`s the bytes to
that URL, and `completeMediaAsset` (`POST .../{mediaAssetId}/complete`)
checks size, sniffed type and SHA-256, then answers the asset `ready`, or
`409` with the asset `rejected`. `getMediaAssetDownload` (`GET
.../{mediaAssetId}/download`) mints a fresh download URL per use. A content
item stores the asset ID, never a URL. No schema carries a storage
credential. The Drive-backed relay `getMediaAssetContent` is the one route
here without a session: its signed `expires` and `signature` are the grant.
Limits are read from `getMediaAssetQuota` (`GET /api/media-assets/quota`).
A file the person picked in Google Drive becomes a `ready` asset with no
upload: `createMediaAssetPickerSession` and `getMediaAssetPickerSession`
(`POST` and `GET .../picker-sessions`) run the Picker, and `importMediaAsset`
(`POST /api/media-assets/import`) copies the picked file, or a file the
connection can already read, into the person's My Drive: `Blowhorn/activity/<item>/media/`
for the content item, or `Blowhorn/drafts/` with no item. `copyMediaAsset`
(`POST .../{mediaAssetId}/copy`) copies it again for another activity, and
`getMediaAssetSettings` and `updateMediaAssetSettings` (`/api/media-assets/settings`)
say when copies are removed after posting. None of these is a hosted tool.
Full contract: [`media-asset-contract.md`](media-asset-contract.md).

## Mention aliases

`v1beta3/mention_alias` serves an organization's who's who at `/api/mention-aliases`: one alias per
(`entity`, `platform`), `entity` compared ignoring case. `getMentionAliases` lists with the shared
list conventions plus repeatable `entity` and `platform` filters, `upsertMentionAliases` writes a batch
all or nothing (`POST`, `200`, an upsert by the natural key, so its payload has no `id`), and
`deleteMentionAlias` removes one. The organization is the session's. Full contract:
[mention-alias-contract.md](mention-alias-contract.md).

## Cursor paging

Most lists page by number (`page`, `pageSize`, `totalCount`). A list over an
append-only series that grows while a client reads it pages by cursor
instead, so a row recorded meanwhile is never skipped or read twice: the
analytics reads and `listRuns` ([analytics-contract.md](analytics-contract.md))
and the analytics history reads
([analytics-history-contract.md](analytics-history-contract.md)), except a
`listActivities` read ordered by `rankBy`, which is not a snapshot.

- Parameters: `cursor` and `limit`, defined once in `v1beta2/core` and
  aliased by `$ref`. `limit` is 1 to 500, 100 by default. A cursor-only list
  never takes `page` or `pageSize`.
- Response: the rows and `nextCursor`, a nullable string. The client sends
  `nextCursor` back as `cursor` with the same filters; null (or omitted on
  dual-mode routes) ends the list. A page may hold fewer rows than `limit`
  and still have a `nextCursor`.
- A cursor is opaque. A server encodes in it what it needs (the last row's
  sort key and a hash of the filters) and answers `400` for a cursor it did
  not issue or one sent with other filters. Clients never build or parse one.
- There is no `totalCount` scan in cursor mode: counting a growing series is
  a second full scan and is stale by the time it is read.
  A client that needs figures over run records asks `getRunSummary`, which
  counts them in one server-side aggregate.

### Optional keyset paging on existing list routes

Seven existing offset-paged list routes also accept optional `cursor` and
`limit` query parameters so clients such as the Blowhorn desktop can page
through them by keyset without breaking offset-paged callers:

| Route | Operation | Keyset order |
| --- | --- | --- |
| `GET /api/content-items` | `listContentItems` | `rowNumber ASC, id ASC` (`row_number, id`) |
| `GET /api/schedules` | `listSchedules` | `updatedAt DESC, id DESC` (`updated_at DESC, id DESC`) |
| `GET /api/profiles` | `getProfiles` | `updatedAt DESC, id ASC` (`updated_at DESC, id`) |
| `GET /api/integrations/connections` | `getConnections` | `updatedAt DESC, id ASC` (`updated_at DESC, id`) |
| `GET /api/ledgers/{ledger}/entries` | `listLedgerEntries` | `entryKey ASC` (`entry_key`) |
| `GET /api/events/list` | `getEvents` | `createdAt DESC, id DESC` (`created_at DESC, id DESC`) |
| `GET /api/identity/orgs/{orgId}/users` | `getUsersForOrg` | `lastLoginTime DESC NULLS LAST, id ASC` (`last_login_time DESC NULLS LAST, id`) |

- **Offset mode** (neither `cursor` nor `limit` sent): each route behaves
  identically to before, including offset paging (`page`, `pageSize` or
  `pagesize`, `totalCount`, `order`), and omits `nextCursor` from the
  response so older clients remain byte-compatible.
- **Cursor mode** (`cursor` or `limit`, or both, sent): rows are ordered by
  the route's fixed keyset order above, and the page envelope carries
  optional nullable `nextCursor` (null or omitted on the last page). The
  server skips the separate `totalCount` scan (`totalCount` is `0` when
  present, or omitted where optional; `page` is `0` and `pageSize` is the
  effective `limit` when present). Clients in cursor mode read only the
  items array and `nextCursor`.
- **Validation**: combining `cursor` or `limit` with `page`, `pageSize`,
  `pagesize`, or `order` answers `400`. An out-of-range `limit`, a cursor
  the server did not issue (or issued for another route), or a cursor sent
  with different filter parameters answers `400`.
- **Generated Go**: each of the seven page schemas declares
  `x-omitempty: true` on `nextCursor`, so the generated field is
  `json:"nextCursor,omitempty"` and a server that encodes the page with a nil
  `NextCursor` sends no member. oapi-codegen leaves `omitempty` off a
  nullable property without that extension, which answers
  `"nextCursor": null` in offset mode. A new page schema with an optional
  `nextCursor` declares the extension too. A cursor-only page, which requires
  `nextCursor`, never declares it: its last page sends `null`.
  `TestNextCursorOmitemptyFollowsRequired` holds both rules across every
  construct.

## Ledgers

`v1beta3/ledger` is one generic, organization-scoped construct for "has this
been done" sets shared by several workers. Record is `POST
/api/ledgers/{ledger}/entries` and is idempotent on (organization, ledger,
entryKey): `201` for a new key, `200` with the stored entry, unchanged, for an
existing one.

`POST /api/ledgers/{ledger}/claims` (body: `entryKey`, `connectionId`,
optional `value`) gives a key to exactly one connection. `connectionId` must be
the caller's own live connection in the session organization (for example the
connection a desktop client registered for its machine); any other connection
is `404`. `value` is stored only when the claim creates the entry and is
ignored otherwise. The claim lives on its own collection so it cannot collide
with the `{entryKey}` route. It returns `201` when it created the entry, `200`
when the connection now holds an existing entry or already held it, and `409`
when another live connection holds it. The holder is returned as
`claimedByConnectionId`, a reference to `connections.id`; a claim ends when the
entry is deleted or the holding connection is deleted, except in the ledger
`pending-send`, where a claim is never moved and `claim` answers `409` for
that key while the entry exists.

`GET`, `PUT` and `DELETE /api/ledgers/{ledger}/entries/{entryKey}` read,
replace and release a key; a key outside that ledger is `404`. `PUT`
(`updateLedgerEntry`) replaces `value` wholesale and advances `updatedAt`
(strictly increasing, so it works as a version token). It never changes
`entryKey`, `claimedByConnectionId`, `claimedAt`, `createdAt` or `id`, does
not create a missing key, and does not check who holds a claim, except in the ledger `pending-send`, where
it must carry the holder's `connectionId` (`409` otherwise). Optional
`expectedValue` and `expectedUpdatedAt` make the write conditional: JSON
equality for the value (key order and whitespace do not matter) and exact
equality for `updatedAt`. Both may be sent, and then both must hold. With
neither, the update is unconditional. A mismatch is `412` and changes
nothing. Recording still never changes an existing entry; changing a value
is this update. Product data such as contacts is a
ledger with a composite key (for example `platform:handle`) and a JSON value,
not its own route tree.

`GET /api/ledgers/{ledger}/entries` (`listLedgerEntries`) lists a ledger with
the shared list conventions: the core `page`, `pageSize`, `search` and `order`
parameters and a `LedgerEntryPage` envelope (`page`, `pageSize`, `totalCount`,
`ledgerEntries`). `search` matches entry keys containing the term, ignoring
case; `order` takes `entryKey`, `createdAt` or `updatedAt` and defaults to
`entryKey asc`. An empty ledger is an empty page; a non-member gets `404`.

Ledgers are organization-shared bookkeeping: any member of the session
organization may record, claim, list, read, update and delete. A claim is
bound to a connection the caller owns, so one member cannot claim on behalf
of another member's machine; a delete or an update is not checked against
who holds the key, except in the ledger `pending-send`, where an update must
name the connection that wrote the entry and a delete is refused while its
occurrence is open (`409`). The two reads are to also check View Ledger Entries
(Workflow Management / Ledgers), which every member role holds, so an OAuth
token without `analytics:read` gets `403` (planned with the typed analytics
reads in Cloud; until then they check membership only). The analytics ledgers have typed,
cursor-paged reads under `/api/analytics/` that filter by subject and day;
the ledger reads carry no `x-mcp`, because their free `ledger` argument
would also reach ledgers holding other people's contact details
([analytics-contract.md](analytics-contract.md)).

## Design saves

`POST /api/pattern` (`saveDesign`, Meshery Server) creates or updates a design.
The optional `expectedUpdatedAt` makes an update conditional, as it does on a
ledger entry: echo the `updatedAt` last read, and a stored design that changed
since answers `412` and is left as it is. Without it the save is unconditional,
so existing clients keep working. Meshery Server checks it for designs kept by
its built-in provider. It does not pass it on to a remote provider.
