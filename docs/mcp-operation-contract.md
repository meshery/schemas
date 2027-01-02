# MCP operation contract (`x-mcp`)

The hosted MCP server builds its tools from the schemas in this repository,
not from hand-written code. An operation becomes a tool when it carries the
operation-level extension `x-mcp`. This page is the contract for that
extension, the OAuth scopes it names, and the lint that enforces it.

## Where the pieces live

| Piece | Location |
| --- | --- |
| The shape of the `x-mcp` value (JSON Schema) | [`schemas/extensions/mcp-operation.yaml`](../schemas/extensions/mcp-operation.yaml) |
| The scope strings | `definitions.McpScope.enum` in the same file, defined once |
| Scope to keychain to permission keys | [`build/oauth-scopes.json`](../build/oauth-scopes.json) |
| The keychains and the keys | `build/permissions.csv` (Security Management / Keychains, and the key rows) |
| The generated map | `OAuthScopeGrants` in `models/permissions` (Go), `OAuthScopes` in `typescript/permissions.ts` |
| The lint | validate-schemas Rule 48, `validation/rules_mcp.go` |
| A tool error's `structuredContent` | `McpToolError` in [`v1beta2/core/api.yml`](../schemas/constructs/v1beta2/core/api.yml) ([Tool errors](#tool-errors)) |

**Why not `schemas/constructs/v1beta3/mcp/`.** A construct directory is
discovered by its `api.yml`: the Go validator walks every construct for entity
files, templates and an `api.yml`, and the bundler and generators discover
packages by `api.yml`. A directory with a JSON Schema and a README but no
`api.yml` would be validated as an entity with no templates. `x-mcp` is an
extension, not a construct, so its schema sits under `schemas/extensions/`,
next to `schemas/constructs/` inside the embedded `schemas` tree (so a Go
server can read it through `schemas.Schemas`), and this page lives in `docs/`
with the other contracts.

## The extension

```yaml
get:
  operationId: listContentItems
  x-internal: ["cloud"]
  x-mcp:
    expose: true
    title: List content items
    scope: content:read
    description: >-
      Read-only. Returns a paginated list of the live content items ...
  parameters:
    - $ref: "#/components/parameters/currentOrgId"
```

| Field | Type | Meaning |
| --- | --- | --- |
| `expose` | boolean, required | The hosted server lists and serves the operation as a tool. `false` keeps it annotated and hidden. Same name as the local MCP server's `x-mcp.expose`. |
| `title` | string, optional | Tool title shown to the person connecting an AI app. Defaults to the operation's `summary`. |
| `description` | string, optional, 1-2000 characters | The tool description shown to the connecting app. When present it replaces the operation's OpenAPI `description` (or `summary` when there is none); when absent the tool falls back to those. |
| `scope` | enum, required | The OAuth scope a token needs to call the operation. |
| `destructive` | boolean, optional | The MCP `destructiveHint`, stated only as `true`, only on a POST or PUT. |
| `idempotent` | boolean, optional | The MCP `idempotentHint`, stated only where the method's default is wrong, never on a GET. |
| `openWorld` | boolean, optional | The MCP `openWorldHint`, stated only as `true`. |
| `outputSchema` | string, optional | A local `#/components/schemas/<Name>`: the tool's output schema and the projection of its result. |

The value is closed: those eight are the only keys. There is no `readOnly`
flag (read-only is the method), and the lint refuses one and any other key.

**The tool name is the `operationId`.**

**Hints default from the HTTP method.** Absent hints are:

| Method | `readOnlyHint` | `destructiveHint` | `idempotentHint` | `openWorldHint` |
| --- | --- | --- | --- | --- |
| GET | true | false | true | false |
| PUT | false | false | true | false |
| POST that declares `Idempotency-Key` (optional or required) | false | false | true | false |
| any other POST, and PATCH | false | false | false | false |

An operation states a hint only where its behavior differs from that default,
and Rule 48 refuses a hint that repeats it, so every written hint carries
information:

- `destructive: true` on a POST or PUT whose call can end something a person
  would want to keep: retracting a queued content item, cancelling a schedule,
  stopping the organization's scheduled work. A client may ask before calling
  it. A GET never carries it. Deleting stays impossible: a DELETE is never a
  tool.
- `idempotent: true` on a POST whose repeat with the same arguments changes
  nothing more (`completeMediaAsset`, a state change to a fixed state), or
  `idempotent: false` on a PUT or keyed POST whose repeat is not safe. A GET
  never carries it.
- `openWorld: true` on a tool that reaches a system outside the provider, for
  example storing a file in the person's connected Google Drive.

**Output intent (`outputSchema`).** Absent, the tool advertises no MCP
`outputSchema` and returns the 2xx JSON body as is, which is what every tool did
before the field existed. Present, it names a component schema in the same
`api.yml`; the hosted server advertises it as the tool's `outputSchema`,
returns the result as `structuredContent` that validates against it, and
projects the response onto it, so a property the schema does not declare never
reaches the model. The lint requires it to be an object schema that is a
projection of the 2xx `application/json` response at every depth (allOf and
array items followed): each property it declares, at each path, is a property
of the response at the same path, and each property it requires, the response
requires too, so the projection only removes fields and never promises one the
response may leave out. Use it to keep a field away from a model without
changing the HTTP API. A response that is a bare array cannot have one: MCP
requires an object output schema. The projections today:

| Tool | `outputSchema` | What a model never sees |
| --- | --- | --- |
| `getUser` | `UserIdentity` | email, avatar, bio, location, socials, linked sign-in providers (`linkedAccounts`), login and terms times, provider, every preference but `selectedOrganizationId` (Grafana and Prometheus settings and URLs included), teams |
| `getOrgs` | `OrganizationSummaryPage` | the open invitation id (`inviteId`), the custom domain, owner, location and metadata Cloud serves on the row |
| `getWorkspaces`, `getWorkspaceById` | `WorkspaceSummaryPage`, `WorkspaceSummary` | the owner's name, email and avatar, and the free-form metadata |
| `getProfileConnections` | `ProfileConnectionSummaryPage` | each linked connection's URL, description, metadata and credential reference, whoever registered it |

`TestHostedMcpProjectionsKeepPersonalFieldsOut` pins every field each
projection keeps and refuses a projection that keeps a field named `email`,
`inviteId`, `domain`, `owner`, `metadata`, `url`, `credentialId` or another
personal or credential field at any depth.

The profile reads (`getProfiles`, `getProfileById`, `getProfilesOfWorkspace`)
are not projected. A profile holds no personal data and no credential (the
profile contract keeps credentials out of its `metadata`); its `owner` and
`userId` are ids, and its `metadata` holds the run settings a model needs to
act as the profile. A profile field that carries personal data gets a
projection first.

**Descriptions.** MCP clients never see HTTP response headers; the hosted
server maps only the JSON body into the tool result. A shared OpenAPI
description may therefore say things that are true of the HTTP API and wrong
for a tool (`getScheduleById` names the `ETag` header). `x-mcp.description`
is the MCP-facing text, so the shared description stays accurate for HTTP
clients. Every GET tool's MCP description starts with "Read-only." (Rule 48
enforces it), and must not advertise an HTTP-only header such as `ETag` unless the tool
result actually includes it. Every operation annotated today sets one.

## What the lint enforces (Rule 48)

An operation with `x-mcp` fails `make validate-schemas` unless:

1. It has an `operationId`.
2. It has a 2xx response whose `application/json` content has a schema (the
   tool's output schema).
3. `scope` is present and is one of the defined scopes.
4. It is not `approveRequest` or `denyRequest`. Approving and denying a
   request is a human act in the app and never a tool, so an AI app cannot
   decide its own request.
5. It is not a DELETE. The hosted server exposes no delete tool.
6. It accepts the optional `X-Current-Orgid` header (below), and declares no
   header a tool cannot send: a tool's header arguments are `X-Current-Orgid`
   and, on a POST, an optional `Idempotency-Key`. A PUT may also accept an
   optional `If-Match` for HTTP clients; the tool never sends it. An
   operation whose tools need a precondition offers one in the body
   (`expectedUpdatedAt` on `updateSchedule`, `expectedFingerprint` on
   `updateContentItem`); the rule does not check that, review does. Any
   other header, or a required one, is refused.
7. Its value matches the extension schema: `expose` is a boolean, `title` is a
   non-empty string when present, `description` is a non-empty string of at
   most 2000 characters that, on a GET, starts with "Read-only." when present, and no
   other key appears.
8. Each stated hint (`destructive`, `idempotent`, `openWorld`) is a boolean,
   `destructive` and `idempotent` are not on a GET, and none repeats the
   method's default.
9. `outputSchema`, when present, is a local `#/components/schemas/<Name>` of
   the same document, an object schema that declares properties, and, at
   every depth, declares no property the 2xx `application/json` response
   lacks and requires none the response leaves optional.

The rule scans every non-deprecated construct `api.yml` of every version, not
only the newest version of each construct, because an operation can be served
from an older version (`getUsersForOrg` is in `v1beta2/user`). A spec that fails to
load is reported as a blocking Rule 12 violation by the main audit and is
excluded from this scan to avoid a duplicate Rule 48 finding, so a broken spec
cannot silently hide unchecked operations; only a spec that loads and carries
`x-deprecated` is skipped. The tests are in
`validation/rules_mcp_test.go` (each failure case and the passing case) and
`validation/mcp_operation_contract_test.go` (the real tree).

## The operations that carry it

| `operationId` | Version | Route | Scope |
| --- | --- | --- | --- |
| `listContentItems` | v1beta3/content_item | `GET /api/content-items` | `content:read` |
| `getContentItem` | v1beta3/content_item | `GET /api/content-items/{contentItemId}` | `content:read` |
| `getConnections` | v1beta3/connection | `GET /api/integrations/connections` | `connections:read` |
| `getEvents` | v1beta3/event | `GET /api/events/list` | `events:read` |
| `listSchedules` | v1beta3/schedule | `GET /api/schedules` | `schedule:read` |
| `getScheduleById` | v1beta3/schedule | `GET /api/schedules/{scheduleId}` | `schedule:read` |
| `getUser` | v1beta3/user | `GET /api/identity/users/profile` | `account:read` |
| `getFeaturesByOrganization` | v1beta1/feature | `GET /api/entitlement/subscriptions/organizations/{orgId}/features` | `account:read` |
| `getPlatformSessions` | v1beta3/connection | `GET /api/integrations/platform-sessions` | `connections:read` |
| `getChromeProfileMappings` | v1beta3/connection | `GET /api/integrations/chrome-profile-mappings` | `connections:read` |
| `insertContentItem` | v1beta3/content_item | `POST /api/content-items` | `content:write` |
| `updateContentItem` | v1beta3/content_item | `PUT /api/content-items/{contentItemId}` | `content:write` |
| `updateContentItemFields` | v1beta3/content_item | `PUT /api/content-items/{contentItemId}/fields` | `content:write` |
| `retractContentItem` | v1beta3/content_item | `POST /api/content-items/{contentItemId}/retract` | `content:write` (`destructive`, `idempotent`) |
| `listMediaAssets` | v1beta3/media_asset | `GET /api/media-assets` | `content:read` |
| `getMediaAsset` | v1beta3/media_asset | `GET /api/media-assets/{mediaAssetId}` | `content:read` |
| `getMediaAssetQuota` | v1beta3/media_asset | `GET /api/media-assets/quota` | `content:read` |
| `createMediaAsset` | v1beta3/media_asset | `POST /api/media-assets` | `content:write` |
| `completeMediaAsset` | v1beta3/media_asset | `POST /api/media-assets/{mediaAssetId}/complete` | `content:write` |
| `createSchedule` | v1beta3/schedule | `POST /api/schedules` | `schedule:write` |
| `updateSchedule` | v1beta3/schedule | `PUT /api/schedules/{scheduleId}` | `schedule:write` (`destructive`: it cancels) |
| `getOrgSchedulePause` | v1beta2/organization | `GET /api/identity/orgs/{orgId}/schedule-pause` | `schedule:read` |
| `updateOrgSchedulePause` | v1beta2/organization | `PUT /api/identity/orgs/{orgId}/schedule-pause` | `controls:write` |
| `getOrgScheduleStop` | v1beta3/schedule_stop | `GET /api/identity/orgs/{orgId}/schedule-stop` | `schedule:read` |
| `updateOrgScheduleStop` | v1beta3/schedule_stop | `PUT /api/identity/orgs/{orgId}/schedule-stop` | `controls:write` (`destructive`) |
| `getMentionAliases` | v1beta3/mention_alias | `GET /api/mention-aliases` | `content:read` |
| `getProfiles` | v1beta3/profile | `GET /api/profiles` | `profiles:read` |
| `getProfileConnectionMappings` | v1beta3/profile | `GET /api/profiles/connections` | `profiles:read` |
| `getProfileById` | v1beta3/profile | `GET /api/profiles/{profileId}` | `profiles:read` |
| `getProfileConnections` | v1beta3/profile | `GET /api/profiles/{profileId}/connections` | `profiles:read` |
| `getWorkspaces` | v1beta3/workspace | `GET /api/workspaces` | `profiles:read` |
| `getWorkspaceById` | v1beta3/workspace | `GET /api/workspaces/{workspaceId}` | `profiles:read` |
| `getProfilesOfWorkspace` | v1beta3/workspace | `GET /api/workspaces/{workspaceId}/profiles` | `profiles:read` |
| `listRequests` | v1beta3/request | `GET /api/requests` | `approvals:read` |
| `getRequest` | v1beta3/request | `GET /api/requests/{requestId}` | `approvals:read` |
| `getOrgs` | v1beta2/organization | `GET /api/identity/orgs` | `account:read` |
| `getDesktopConnectionsOfOrganization` | v1beta3/connection | `GET /api/integrations/connections/desktop` | `connections:read` |
| `listFollowerHistory` | v1beta3/analytics_history | `GET /api/analytics/follower-history` | `analytics:read` |
| `listMetricSubjects` | v1beta3/metric_subject | `GET /api/analytics/metric-subjects` | `analytics:read` |
| `listMetricDefinitions` | v1beta3/metric_definition | `GET /api/analytics/metric-definitions` | `analytics:read` |
| `listActivities` | v1beta3/activity | `GET /api/analytics/activities` | `analytics:read` |
| `listMetricRollups` | v1beta3/metric_rollup | `GET /api/analytics/metric-rollups` | `analytics:read` |
| `listMetricTotals` | v1beta3/metric_total | `GET /api/analytics/metric-totals` | `analytics:read` |
| `listActivityMetrics` | v1beta3/activity_metrics | `GET /api/analytics/activity-metrics` | `analytics:read` |
| `listFollowerMetrics` | v1beta3/follower_metrics | `GET /api/analytics/follower-metrics` | `analytics:read` |
| `listContentMetrics` | v1beta3/content_metrics | `GET /api/analytics/content-metrics` | `analytics:read` |
| `listFollowerDemographics` | v1beta3/follower_demographics | `GET /api/analytics/follower-demographics` | `analytics:read` |
| `getActivityResult` | v1beta3/activity_result | `GET /api/analytics/activity-results/{contentItemId}` | `analytics:read` |
| `listRuns` | v1beta3/run_record | `GET /api/events/runs` | `events:read` |
| `getRunSummary` | v1beta3/run_record | `GET /api/analytics/runs/summary` | `events:read` |
| `listRunKinds` | v1beta3/run_record | `GET /api/analytics/run-kinds` | `events:read` |
| `getEntitlementSummary` | v1beta3/plan | `GET /api/entitlement/summary` | `account:read` |

The schedule tools write one schedule: its action is a schedulable command,
its `params` have a typed layout with a server-assigned `rowNumber`, a one-time
schedule with `runAt` now is the run-now path, `dryRun` rehearses, and
`status` `cancelled` cancels (with the Cancel schedule key). When the plan has
publish approval, a write that adds or re-arms a live ad-hoc engagement
schedule (not a dry run) answers `403` without the Decide Content Item
Approvals key; a cancel, pause or disable never does. The contract is [schedule-contract.md](schedule-contract.md).
The four organization controls are in
[schedule-pause-contract.md](schedule-pause-contract.md).

The media asset tools let a client upload a file that a content item then
posts; see "Hosted MCP tools" in [media-asset-contract.md](media-asset-contract.md).
`updateMediaAsset` carries no `x-mcp`: it can shorten retention, which is a de
facto delete.

`getPlatformSessions` answers "where is this social account signed in?"; its
contract is [platform-session-contract.md](platform-session-contract.md).
`getChromeProfileMappings` answers "where are Chrome profiles mapped?"; its
contract is [chrome-profile-mapping-contract.md](chrome-profile-mapping-contract.md).

The analytics reads (`listFollowerHistory`, `listActivityMetrics`,
`listFollowerMetrics`, `listContentMetrics`, `listFollowerDemographics`), the
run history (`listRuns`), its summary (`getRunSummary`) and the run kinds
present (`listRunKinds`), and the activity result of one content item
(`getActivityResult`) answer typed rows and figures over the analytics
ledgers and the run records, and `getEntitlementSummary` answers what the
plan allows and how much of it is in use; their contract is
[analytics-contract.md](analytics-contract.md). The run reads are under
`events:read` because they read events; their `organization` scope needs Edit
Organization, which no scope carries, so an AI app reads its person's own
runs. `listLedgerEntries` stays un-annotated: its free `ledger` argument would
also reach contact ledgers.

**The content writes follow the two-gate rule.** `insertContentItem`,
`updateContentItem` (replace the fields sent), `updateContentItemFields`
(merge the `data` keys sent) and `retractContentItem` (take an item back out
of the queue and keep it) are the only tools that write content items (the
media asset tools write files, never a post). They never publish and never
approve. The client that runs the queue posts an item only when both gates
are open: its `data.approved` is true (marked ready, a content value the AI app
may set itself) and its typed `approved` is true (no hold). Whether a write
is held follows the organization's plan and the writer's key: when the plan has
publish approval and the writer lacks Decide Content Item Approvals (read in the
session organization, narrowed by the token's scopes), an inherited policy
resolves to required, and the write
lands with `approved` false and a pending `content_item_approval` request that
only a person holding Decide Content Item Approvals decides in the app
(`approveRequest` carries no `x-mcp`, and no scope carries that key);
otherwise it lands with no hold and `approved` true, and posts once marked
ready. An edit to an item whose stored `approvalPolicy` a person set to
`required` is held whatever the plan. The profile preference
`agentsActWithoutApproval` is not consulted during the interim. The full rule
is "Two gates" in [content-item-contract.md](content-item-contract.md#approval-policy).
The rules the schema states and a test pins:

- The descriptions of `insertContentItem`, `updateContentItem` and
  `updateContentItemFields` promise approval in neither direction. Each names
  the plan condition, tells the caller to show the person the exact content
  and get their yes before calling (whether a person's approval follows
  depends on the organization's plan), and names the result fields that say
  what happened: `approved` false means the item is held for a person's
  decision, and `approvalRequired` says whether approval applies to it. Their
  titles name no approval. `TestHostedMcpContentWritesPromiseApprovalOnlyByPlan`
  fails on a title or description that says the write always, or never, waits
  for a person.
- The scope is `content:write`, whose keychain (Content Edit) carries Create
  Content Item, Edit Content Item and Retract Content Item and no decide or
  delete key.
- No payload field sets approval. `approved`, `createdByClient`,
  `approvalRequired` and `approvalPolicySource` are not in `ContentItemPayload`,
  `ContentItemFieldsPayload` or `ContentItemRetractPayload`, and the bodies are
  closed, so sending one answers `400`.
- `data` is typed (`ContentItemData`), and an AI app may send the result and
  record keys `date_promoted`, `promotion_link` and `extra["Approved by"]` only
  as stored; changing one answers `400`
  ([content-item-contract.md](content-item-contract.md#result-and-record-keys-are-not-an-ai-apps-to-write)).
  `createdByClient` is set by the server from the access token's OAuth client.
  `approvalPolicy` is the one approval field a write carries, and a caller
  without Decide Content Item Approvals who sends a value other than the stored
  one (or `required` or `not_required` on insert) gets `403`.
- An edit to the content of an item re-resolves its hold as on insert, and
  never lifts one: an unapproved item stays unapproved with a fresh pending
  request, as for every writer (the open-request invariant in
  [content-item-contract.md](content-item-contract.md)).
- `retractContentItem` sets `data.approved` false, holds the item with a
  pending request and records who retracted it; only a person undoes it, by
  approving that request in the app and marking the item ready. Its tool
  states `destructive: true` and `idempotent: true`. It is gated by Retract
  Content Item, which the Content Edit keychain carries.
- `insertContentItem` is idempotent through `Idempotency-Key`, and an update
  is conditional through `expectedFingerprint`: a stale value answers `409`
  and changes nothing. A client should always send it; `updateContentItem`
  keeps it optional because people's writers share the payload, and
  `updateContentItemFields` requires it.
- The organization's plan limit of content items created per UTC day (the
  `ContentItemsPerDay` quantity, counting every create whoever made it) answers
  `429` on `insertContentItem` once a positive quantity is reached; a plan that does not list the feature or lists it with quantity `0` answers the plan-miss `403`. The operation declares the `429` (every operation declares the shared `429` for rate limits).
- All four accept `X-Current-Orgid`. Where more than one organization
  qualifies and none is named, the `409` carries the
  `OrganizationSelectionRequiredError` body: `insertContentItem` adds it to the
  `InsertConflict` bodies, and the three writes on an existing item declare
  `UpdateConflict`, the stale-fingerprint text beside the selection body.
- The hosted server enforces the write policy, the idempotency store and the
  daily limit; this repository only declares the contract. Multi-tenancy and
  token and audience validation stay in the server that owns the route.

`getUser` is the account profile read. Its published `operationId` is
`getUser`, and renaming a published operation changes generated client names,
so the tool is named `getUser` and its `title` says "Get the current user
profile". Its result is projected onto `UserIdentity`: the user's id and name,
the selected organization and the organization memberships with role names.
`getOrgs` is the organization list, projected onto `id`, `name` and
`description`, the fields of an organization selection `choice`; its `all`
query lists organizations the caller is not a member of, needs View All
Organizations, which no scope carries, and answers `403` to a scoped token.
A test pins this set: a later change that adds a
tool adds one annotation and one line to that test, and one line naming the
key its route checks (below).

**Reads that are not tools.** `getProviderCapabilities` is served at
`/{version}/capabilities`, outside `/api`, takes the client's own version in
its path, authenticates optionally, and keeps its own `X-Current-Orgid`
(membership reporting, not the selector); it is a client handshake, and a
hosted tool path must start with `/api/`. The organization's plan, caps and
platforms reach a model through `getFeaturesByOrganization` and through
`getEntitlementSummary`
([analytics-contract.md](analytics-contract.md#entitlement-summary)), which a
model can call once Cloud serves the route. There is
no platform capabilities read yet. `getFeaturesByOrganization` is defined in the sidecar
`v1beta1/feature/feature_operations.yml` and reached from `api.yml` through a
path-level `$ref`; the bundler, the lint and the tests follow it, and a tool
generator must follow it too rather than read inline operations only.

## Operations that are never tools, and operations that may become tools

`TestNothingElseIsAnnotated` holds `mcpNeverAnnotated`, the operations that
never carry `x-mcp`, with the reason:

| `operationId` | Why never |
| --- | --- |
| `approveRequest`, `denyRequest` | Deciding a request is a human act in the app, so an AI app can never approve or deny its own work. Rule 48 refuses them too. |
| `patchOrgPreferences` | It also writes branding and links and is role gated, so no scope keychain can bound it. |
| `updateOrg` | It rewrites the whole organization and is role gated, so no scope keychain can bound it. |
| `getBlowhornDesktopShell`, `listBlowhornDesktopActivity` | Desktop aggregates whose parts need keys of several scope keychains (and, for the shell, list members' email addresses), so no single scope can bound them; each part is already a tool on its own route ([blowhorn-desktop-contract.md](blowhorn-desktop-contract.md)). |
| `getBlowhornDesktopRevision` | A desktop cache revalidation token; it answers no record data a model could use. |

Every DELETE is refused by Rule 48 as well; retracting a content item and
cancelling a schedule are state changes (POST or PUT), never a delete.

`listRequests` and `getRequest` carry `x-mcp` under `approvals:read`; an AI app
can read whether its write waits for a person and what the person decided, but
neither tool decides. The schedule tools `createSchedule` and `updateSchedule`
use `schedule:write`; the organization controls `getOrgSchedulePause` and
`getOrgScheduleStop` use `schedule:read`, and `updateOrgSchedulePause` and
`updateOrgScheduleStop` use `controls:write`. The update operations take the
optional `X-Current-Orgid` header; see
[schedule-pause-contract.md](schedule-pause-contract.md). Each uses a scope
whose keychain carries the key its route checks.

## Scopes are keychains

A scope is a keychain (decision 6 of the hosted MCP design). Each scope names
exactly one new keychain, and the keychain carries the permission keys its
tools need, every one of them (a complete keychain) and nothing more. A
token's effective keys are the user's keys in the request's organization
intersected with the keys of the keychains its scopes name. Reads are scopes
too: a token without a read scope cannot call that read.

| Scope | Keychain | Keys it carries |
| --- | --- | --- |
| `content:read` | Content View | View Content Items |
| `content:write` | Content Edit | Create Content Item, Edit Content Item, Retract Content Item (its description names the upload of files to the person's connected Google Drive) |
| `schedule:read` | Schedule View | View Schedules |
| `schedule:write` | Schedule Edit | Create schedule, Edit schedule, Cancel schedule |
| `connections:read` | Connection View | View Connections (Workspace Management) |
| `events:read` | Event View | View Events |
| `account:read` | Account View | View Profile, View Plans |
| `profiles:read` | Profile View | View Profiles, View Workspace (Workspace Management) |
| `profiles:write` | Profile Edit | Create Profile, Edit Profile (Workspace Management) |
| `approvals:read` | Request View | View Requests |
| `analytics:read` | Analytics View | View Ledger Entries (Workflow Management / Ledgers) |
| `controls:write` | Control Edit | Pause schedules, Stop schedules |
| `platforms:read` | Platform Read | Read Reddit (Workflow Management / Platforms) |

Keys added for these scopes, all in `build/permissions.csv` and pinned by ID in
`validation/oauth_scope_grants_test.go`:

| Key | Generated constant | Roles | Keychain |
| --- | --- | --- | --- |
| Retract Content Item (Catalog Management / Content Items) | `CatalogManagementRetractContentItem` | members (User, Team Admin, Workspace Admin, Org Admin, Provider Admin) | Content Edit |
| Cancel schedule (Workflow Management / Schedules) | `WorkflowManagementCancelSchedule` | members | Schedule Edit |
| Stop schedules (Workflow Management / Schedules) | `WorkflowManagementStopSchedules` | Org Admin | Control Edit |
| View Ledger Entries (Workflow Management / Ledgers) | `WorkflowManagementViewLedgerEntries` | members | Analytics View |
| Read Reddit (Workflow Management / Platforms) | `WorkflowManagementReadReddit` | members | Platform Read |

Retract and cancel are state changes, never deletes: a retracted item leaves
the posting queue and stays readable, and a cancelled schedule never runs
again and stays readable. Pause schedules moved from `schedule:write` to
`controls:write`, so a token that may edit one schedule cannot halt every
schedule of the organization; no route checked it before the move.

**Reading Reddit is one key.** Read Reddit decides whether Reddit is read,
for an AI app and a person alike, attended or not: there is no other rule and
no per-schedule flag. The key sits in the Platform Read keychain, the scope
`platforms:read`, whose consent line says it lets the holder read Reddit
through the person's signed-in browser. Adding a key to Platform Read later
would widen every existing `platforms:read` grant beyond the consent line, so
it needs its own decision. Every member role holds the key as shipped; an
organization changes that by editing the roles' keychains, and a connection
narrows it by the scopes it was granted, like any other key. Creating or
arming a `watch` schedule whose `platform` is `reddit`, `all` or omitted (it reads as
`all`), and claiming
one, needs Read Reddit (`docs/schedule-contract.md`, "The keyword watch").
No operation is annotated with `platforms:read` yet: Cloud checks the key on
the schedule writes and the claim, and a token holds it through the scope.

Each scope's description is the consent line a person reads before granting
it. It is written once per scope, the same text in `build/oauth-scopes.json`
and in `x-enumDescriptions` of the extension schema
(`TestScopeDescriptionsAgree`), and it says what the scope never does where a
person could expect it to (approve, delete, decide).

Rules the map keeps (`validation/mcp_operation_contract_test.go`,
`validation/oauth_scope_grants_test.go`, `tests/oauth-scopes.test.js`):

- The scope set in `build/oauth-scopes.json` equals the enum in the extension
  schema.
- Every keychain is defined in `build/permissions.csv` and no two scopes share
  one. Every scope's keychain and keys are pinned by name and ID.
- No scope carries a key that deletes, removes or decides a request. The rule
  reads each key's Function and refuses the verbs delete, remove, destroy,
  purge, erase, revoke, approve, reject,
  deny, decide and accept, and refuses every deciding key a request kind names
  (`x-decision-key`), so a key added to the sheet later is covered without a
  list to keep in step. `make generate-permissions` refuses a key by the verb
  rule too (`forbiddenScopeKeyReason` in `build/lib/permissions.js`; the
  `x-decision-key` check is in the Go test), and
  `TestScopeKeyRuleRefusesDeleteAndDecideKeys` proves the check fails a
  keychain that carries one.
- The organization-wide pause and stop keys sit in `controls:write` only.
- No scope, keychain or key name contains a product name.

`make generate-permissions` reads the map and emits `OAuthScopeGrants` (Go) and
`OAuthScopes` (TypeScript). It fails when a scope names a keychain or key the
permissions source does not define, or a key that deletes, removes or decides.

**The key each tool's route checks.** `hostedMcpRouteKeys` in
`validation/mcp_operation_contract_test.go` names, for every tool, the key its
route checks, and `TestHostedMcpScopesCarryTheRouteKey` fails when the tool's
scope keychain does not carry it: a token's effective keys are an
intersection, so such a tool could never succeed. Workspaces read under
`profiles:read` because assigning a profile to a workspace is how its members
reach the profile; the scope therefore carries View Workspace beside View
Profiles.

**Routes with no key today.** Connections, events, the organization
features, the ledgers, the workspace reads (`getWorkspaces`,
`getWorkspaceById`), the organization list (`getOrgs`), the account read
(`getUser`) and the desktop install
list (`getDesktopConnectionsOfOrganization`) are not gated by a permission key
in Cloud (membership only), and the profile routes admit a profile's owner or
represented user without a key decision. The keys in `hostedMcpRouteKeys` are
the ones Cloud checks once it keys them: View Connections, View Events, View
Plans (for `getFeaturesByOrganization`), View Profile (for `getUser` and
`getOrgs`), View Workspace, View Profiles and View
Ledger Entries (for the ledger reads and the analytics reads). The analytics
reads, `listRuns`, `getRunSummary`, `listRunKinds` and `getEntitlementSummary`
are new routes, declared with their key (View Ledger Entries, View Events and
View Plans) from the start. Until Cloud keys them (decision 12, U9 step S4), a token
scoped to the matching scope is refused outright with 403 on those routes:
layer5io/meshery-cloud#6369 installs a default-deny gate, so a scoped token on
a route that makes no permission-key decision is refused there. The mention
alias routes are not served by Cloud yet at all.

## The organization selector

Every `x-mcp` operation accepts the optional `X-Current-Orgid` header, the
organization the call acts in (decision 5). It is defined once, as
`components.parameters.currentOrgId` in `v1beta2/core/api.yml`, and each
construct aliases it with a `$ref`. Cloud's membership and permission checks
run in that organization exactly as for any other call.

**How the acting organization is resolved.** A server resolves it per request,
in this order:

1. the `X-Current-Orgid` header (the `organizationId` tool argument), when sent;
2. otherwise the path or query `orgId`, on an operation that takes one, when sent
   (`getWorkspaceById` is the exception: its `orgId` query comes first and
   `X-Current-Orgid` second, and the two are not compared);
3. otherwise the caller's selected organization, when it is not nil;
4. otherwise server-side defaulting among the caller's live memberships.

When exactly one live organization qualifies, it is used. A server never uses
an organization the caller is not a live member of. When the call needs an
acting organization, the caller named none and several qualify, an operation
that declares the `OrganizationSelectionRequired` response answers `409` with
the body
`OrganizationSelectionRequiredError` in `v1beta2/core`: `code` is always
`organization_selection_required`, `message` is the sentence the caller is
shown, and `choices` lists at least two of the caller's own live organizations,
each with its `id`, `name` and `description` (the fields of the
`AvailableOrganization` row of `GET /api/identity/orgs`). The caller repeats
the call with one `choices[].id` as `X-Current-Orgid`. Like the in-flight body
it is not a `MeshkitError`, because a MeshKit `code` is an unstable
component-scoped identifier. Each `choices` item is an
`OrganizationSelectionChoice`, a named schema in `v1beta2/core` mirrored
identically in `v1alpha1/core`, so generated Go carries a named struct and
`choices` is a slice of it. Generated TypeScript exports the standalone
`OrganizationSelectionChoice` type, but its generator dereferences every `$ref`,
so `OrganizationSelectionRequiredError.choices` there is still the inline
`{id, name, description}` shape, structurally identical to the named type.
`OrganizationSelectionChoice` copies the `id`, `name` and `description` fields
of `AvailableOrganization` rather than referring to it, since the organization
construct refers to core and a reference back would be a cycle.

A missing organization is never answered `401`: `401` stays reserved for token
and audience failures. Every hosted read that accepts `X-Current-Orgid` declares
the `409` through the shared `OrganizationSelectionRequired` response in
`v1beta2/core`, aliased in each construct. `getFeaturesByOrganization` does not,
because its path `orgId` always names the acting organization. Declaring the
`409` does not oblige an operation to demand an organization: a call that can
run without one runs without one and never answers `409`: `getUser`, `getOrgs`
(the caller's memberships)
and `getWorkspaces` with neither header nor `orgId` (it spans every
organization the caller is a member of). `TestOrganizationSelectionRequiredIsDeclared`
pins the body, the named `OrganizationSelectionChoice` item and its
`v1alpha1/core` mirror, and the declaration.

`getUserCredentials` (`GET /api/integrations/credentials`, `v1beta2/credential`)
is not a hosted MCP read but follows the same selector. It lists the caller's own
credentials in the acting organization (designated for it via `orgOwner`, or used
by the owner's own live connection in it) plus credentials linked to no
organization. It takes `X-Current-Orgid` and declares `403` (no organization
qualifies), `404` (the named organization is not one the caller is a live member
of, the same answer as an unknown one) and the shared `409`.
`TestGetUserCredentialsDeclaresOrganizationSelection` pins it.

An operation that also takes an organization in its path or query (`orgId`:
`getFeaturesByOrganization` in its path; `getConnections`, `getProfiles`,
`getProfileConnectionMappings` and `getWorkspaces` in its query) must
name the same organization as `X-Current-Orgid` when both are sent. A mismatch
answers `400` and returns nothing; neither value wins, so the header never
overrides the path or query `orgId`. When the header is omitted, a path or
query `orgId` that is sent names the acting organization: it is still subject
to the live-membership rule and does not have to equal a selected organization.
The comparison, when both are sent, is on the parsed UUID and is
case-insensitive, so the same organization written in upper or lower case
matches; the raw strings are never compared. Both operation descriptions
reference this section and declare the `400`. A `403` on these operations is a
permission refusal and a `404` an organization or resource not found, not a
mismatch against a selected organization.

An operation that names a resource in its path that belongs to one
organization (a profile, a workspace, a content item, a request) acts in the
organization the selector resolves, and a resource outside it answers the same
`404` as an unknown one, never a `400`: a mismatch must not disclose that the
resource exists in another organization. On `getWorkspaceById`, an
organization named by its `orgId` query, or else by `X-Current-Orgid`, that does not exist, or that the caller
is not a live member of, answers `404` with the `OrganizationNotFoundError`
body (`OrganizationOrResourceNotFound`); for a live member, a workspace outside
it still answers the same plain-text `404` as an unknown one, and the workspace sub-read `GET` operations keep their uniform `404`
responses (of the six listed in
[HTTP response codes](http-api-design.md#http-response-codes), only
`getProfilesOfWorkspace` declares `X-Current-Orgid`).

A UUID-constrained parameter that is not a UUID answers `400` on every hosted
read: `X-Current-Orgid` on every x-mcp read, `profileId`, `workspaceId`,
`requestId`, and the `orgId`, `userId` and `owner` queries. Each hosted read
declares the `400`.

This rule covers the operations that declare `X-Current-Orgid`, including the
organization schedule pause and stop, which take the path `orgId` too and
declare no `409`. On `getWorkspaces` (a list read taking `X-Current-Orgid` or
the `orgId` query, with no path resource), a supplied organization that does
not exist, or that the caller is not a live member of, answers `404`
(`OrganizationNotFound`). A holder of View All Organizations may name any
organization on these reads. An operation that takes an organization in its path and does
not declare the header checks instead that the caller is a live member of the
organization in its path: a caller who is not receives `404`, the same answer
as an unknown resource, and the operation's permission check runs in that
organization. Separately, `getEnvironments` and `getEnvironmentById` are not
`x-mcp` operations and do not declare `X-Current-Orgid`; they take the required
`orgId` query parameter and follow the `OrganizationNotFound` rules in
[HTTP response codes](http-api-design.md#http-response-codes). The `orgId` of
`getWorkspaces`, `getWorkspaceById` and these environment reads may also be
`all`, every organization at once, for a holder of View All Organizations; from
anyone else it answers `403` with the `AllOrganizationsScopeRefusedError` body.
`getWorkspaceById` reads the organization from its optional `orgId` query first,
then from `X-Current-Orgid`, and does not compare the two.

## `Idempotency-Key`

`components.parameters.idempotencyKey` in `v1beta2/core/api.yml` is an
optional header on `insertContentItem`, `createSchedule` and `createScheduleClaim`. The server keeps
the organization, the user, the key, a hash of the request and the final
response for 24 hours. Only a final response that is not a `5xx` is stored:

- the same key with the same request hash returns the stored response and
  creates nothing again. For `createScheduleClaim` a successful first call stores
  its `201`, so the claim it carries is a snapshot of that moment: it may since
  have been renewed, released or expired, and `getScheduleById` reads the live
  claim;
- the same key with a different request hash answers `422` and creates nothing;
- a retry with the same key that arrives while the first request with that key
  is still being processed answers `409` and creates nothing; once the first
  request has finished without a `5xx`, a retry receives the stored response, and
  after a `5xx` a retry is processed as new;
- a `5xx` is answered only after the server has rolled back the write. A `5xx`
  it answers is not stored: it releases the key's claim, so a retry with the
  same key is processed as new. A response the server has committed is final
  and is stored, even if a gateway in front of the server later fails the
  client's connection;
- no key means no deduplication.

**Precedence.** While the first request with a key is in flight, every retry
with that key answers `409` whatever its body. Only once the first request has
finished does a retry with a different body answer `422`.

**In-flight expiry.** An in-flight claim lasts 24 hours from when it was taken,
the same TTL as the stored response. The repository has no shorter in-flight
lease. If the first request never finishes (its process died, say), its claim
expires after those 24 hours, and a retry after that is processed as new. Until
then, every retry with that key answers `409`.

**The `409` body.** The in-flight `409` is a JSON body of its own,
`IdempotencyKeyInFlightError` in `v1beta2/core`: `code` is always
`idempotency_key_in_flight` and `message` is the sentence the caller is shown.
It is not a `MeshkitError`, because a MeshKit `code` is an unstable
component-scoped identifier and cannot carry a contract value. Clients tell the
in-flight case by that `code`.

- `createSchedule` declares its own `CreateConflict` response. Its body is the
  shared `IdempotencyKeyInFlightError` or the shared
  `OrganizationSelectionRequiredError`; it has no permanent conflict, because
  the server assigns the row number.
- `insertContentItem` declares its own `InsertConflict` response. Its body is
  one of three bodies: `ContentItemInsertConflict`, whose `code` is the
  permanent code; the shared `IdempotencyKeyInFlightError` from
  `v1beta2/core`, whose `code` is `idempotency_key_in_flight`; or the shared
  `OrganizationSelectionRequiredError`, whose `code` is
  `organization_selection_required`. The permanent code is the insert's
  other `409`: `row_number_taken` for a `rowNumber` a live item holds. The
  in-flight code is distinct from it.

All three operations declare the `422` and the `409` responses; the
`createScheduleClaim` `409` is `ScheduleClaimConflict`. A test pins that only
those three operations declare the header, that each declares the `409`, and
that the in-flight code is declared on each and is distinct from the permanent
insert codes.

## Tool errors

A tool call that fails is a result with `isError` true whose
`structuredContent` is an `McpToolError` (`v1beta2/core`). The hosted server
advertises each tool's `outputSchema` as its success schema or this one,
because a client that validates `structuredContent` validates an error's too.
`code` is what a model branches on; `message` is the same failure as the text
content; `remedy` is the next step. The other fields appear when they apply:

| Field | When |
| --- | --- |
| `httpStatus`, `errorCode` | The call reached a route: its status, and its MeshKit code when it named one (component-scoped; branch on `code`). |
| `retryAfterSeconds`, `retryAt` | `rate_limited` or `cap_reached`, when the route said when to retry. |
| `scope` | `insufficient_scope`: the scope the token lacks. A `reddit` or `all` watch write refused for want of Read Reddit names `platforms:read`. A claim is not a tool call, so its refusal is the claim route's own `403`, not a tool error. |
| `choices` | `organization_selection_required`: the organizations to choose from, each an `OrganizationSelectionChoice` (the 409 body's). |
| `planRequirement` | `plan_required`: the organization's plan does not include what the call needs. The same `PlanRequirement` as the 403 body's `planRequirement` ([feature entitlement contract](feature-entitlement-contract.md#a-plan-miss-explains-itself)): the feature in human terms, the organization's current plans, the plans that include it, where the plan is changed and which roles may change it. A model tells its person exactly that, and that an organization admin makes the change, rather than retrying. |

`code` is an open set: a server may add codes, and a client treats one it does
not know as a failure it cannot recover from by itself.
`TestPlanRequirementContract` (`validation/plan_requirement_contract_test.go`)
pins the shape and validates example tool errors.

## Adding a tool

1. Add `x-mcp` to the operation, with a `scope` from the table whose
   keychain carries the key the route checks. State `destructive`,
   `idempotent` or `openWorld` only where the method's default is wrong, and
   `outputSchema` when the result carries a field a model must not see or
   needs a structured output.
2. Add the optional `currentOrgId` parameter, the `400` it implies, and the
   shared `409` `OrganizationSelectionRequired` on a read.
3. Run `make validate-schemas`. Rule 48 names anything missing.
4. Add the operation to `hostedMcpReads` (a GET) or `hostedMcpWrites` (a POST
   or PUT tool) in `validation/mcp_operation_contract_test.go`, the key its
   route checks to
   `hostedMcpRouteKeys`, and its kept fields to `hostedMcpProjections` when it
   names an `outputSchema`.

A new scope is a new keychain: add the keychain and keys to the canonical
Features & Permissions sheet and bring `build/permissions.csv` up to date from
it, never by editing the file (see
[Permission keys start in the sheet](schema-tooling.md#permission-keys-start-in-the-sheet)),
the scope and its consent line to the extension
schema enum and `x-enumDescriptions` and to `build/oauth-scopes.json`, and its
pins to `validation/oauth_scope_grants_test.go` and the seed table in
`TestScopeKeychainKeyMap`.
