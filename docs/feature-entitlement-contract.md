# Feature entitlement contract

`FeatureName` (`schemas/constructs/v1beta1/feature/api.yml`) is the closed set
of entitlements a Layer5 Cloud plan can grant. A `Feature`
(`schemas/constructs/v1beta1/feature/feature.yaml`) pairs one name with a
`quantity`, and `GET /api/entitlement/subscriptions/organizations/{orgId}/features`
returns the features an organization's active subscriptions grant, as a bare
array. Clients decide what they may do from that array alone; there is no
separate license file.

## How a quantity is read

Every feature carries a `quantity`, but the enum holds two kinds of feature and
they read it differently. The `x-enumDescriptions` entry on each value says
which kind it is.

| Kind | Reading | Examples |
| --- | --- | --- |
| Cap | `quantity` is the maximum. `999999999999` is the unlimited sentinel. | `ComponentsInDesign`, `BlowhornProfiles`, `BlowhornDevicesPerSeat`, `SchedulesPerDay`, `ContentItemsPerDay`, `PendingMediaUploadsPerMember`, `BlowhornVoices` |
| Capability | Any `quantity` greater than `0` grants it. `0` refuses it. | `BlowhornBrowserAutomation`, `BlowhornScheduler`, `BlowhornPublishApproval`, every `BlowhornPlatform*` |

Two rules hold for both kinds:

- **A feature the response does not list is not granted.** A client reads it
  as `0`, never as unlimited. The sentinel is only ever an explicit value.
- **A name a client does not know is ignored.** Each product reads its own
  subset, so adding a value for one product never breaks another product's
  client.

`quantity` is `number` with `format: double`; the generated Go field is a
`float64`, which represents the sentinel exactly.

## The posting-client set

The downstream posting client gates publishing on these values. The client
flag column is the name `outbox/entitlement.py` maps each value to; the two voice
values have no flag, since the engine reads them from the plan by name.

| Value | Kind | Client flag |
| --- | --- | --- |
| `BlowhornProfiles` | Cap | `max_profiles` |
| `BlowhornBrowserAutomation` | Capability | `browser_automation` |
| `BlowhornScheduler` | Capability | `scheduler` |
| `BlowhornDevicesPerSeat` | Cap | `max_devices_per_seat` |
| `BlowhornPlatformLinkedIn` | Capability | `platforms` (`linkedin`) |
| `BlowhornPlatformX` | Capability | `platforms` (`x`) |
| `BlowhornPlatformReddit` | Capability | `platforms` (`reddit`) |
| `BlowhornPlatformHackerNews` | Capability | `platforms` (`hn`) |
| `BlowhornPlatformSlack` | Capability | `platforms` (`slack`) |
| `BlowhornPlatformBluesky` | Capability | `platforms` (`bluesky`) |
| `BlowhornPlatformGitHub` | Capability | `platforms` (`github`) |
| `BlowhornPlatformBlog` | Capability | `platforms` (`blog`) |
| `BlowhornVoices` | Cap | Read from the plan by name; no flag. Profiles past it sit out |
| `BlowhornPublishApproval` | Capability | Read from the plan by name; no flag. Gates approval before publishing |

## The daily schedule limit

`SchedulesPerDay` ("Schedules created per day") is a cap: the most schedules an
organization may create in one UTC day. A server counts every create in the
organization since UTC midnight, deleted schedules included, whoever made it,
and refuses the next create with `429` once the count reaches `quantity`; no
permission key lifts it, an Organization Admin's included. An organization
whose plan does not list the feature gets the plan-miss refusal below, since a
feature a plan does not list is not granted. A quantity limit is an
entitlement set by the subscription plan, never a permission key: no key
exists to tell levels of consumption apart. The schedule `429` is described in
[schedule-contract.md](schedule-contract.md).

## The daily content item limit

`ContentItemsPerDay` ("Content items created per day") is a cap: the most
content items an organization may create in one UTC day. A server counts every
create in the organization since UTC midnight, deleted items included, whoever
made them, and refuses the next insert with `429` once the count reaches
a positive `quantity`. No permission key lifts it, and `createdByClient` is provenance
only. It replaces the fixed 100 an AI app could create. An organization whose
plan does not list the feature, or lists it with `quantity` `0`, gets the
plan-miss refusal (`403` with `planRequirement`, below): a cap of 0 is not
granted, so the `429` is never the first answer. The `429` is described in [content-item-contract.md](content-item-contract.md).

## The pending media upload limit

`PendingMediaUploadsPerMember` ("Pending media uploads per member") is a cap:
the most `pending` media assets one member may hold in an organization. A
server counts the member's live `pending` assets whichever caller started them,
a person in the app or an OAuth client acting for them, and refuses the next
create with `429` once the count reaches a positive `quantity`. No permission key lifts
it. It replaces the per-app and per-person server settings. An organization whose plan does not
list the feature, or lists it with `quantity` `0`, gets the plan-miss refusal
(`403` with `planRequirement`, below): a cap of 0 is not granted. The `429` is described in
[media-asset-contract.md](media-asset-contract.md).

## The voice features

`BlowhornVoices` ("Blowhorn voices") is a cap: how many voices an organization
may run. A voice is a `v1beta3` profile; a brand with several handles in one
profile is one voice, and a delegated account counts where its profile lives.
The count is of the organization's profiles. As for any cap, a plan that does not list
`BlowhornVoices` grants none: the summary reads `included` as `0` and every profile the
caller can see sits out, so a plan must list it before an enforcing client turns plan
checks on. Profiles past the cap sit out, the
ones added last first; nothing is deleted, and a sitting-out profile does not
publish. It is separate from `BlowhornProfiles`, which a plan may stop listing
once it grants voices. Extra voices bought on a paid plan raise the quantity
the plan grants; a server reads the larger quantity as for any cap. The
entitlement summary reports the cap, the count and the profiles that sit out
(only those the caller can see, so a hidden profile's id is never listed)
(see [analytics-contract.md](analytics-contract.md#entitlement-summary)).

`BlowhornPublishApproval` ("Blowhorn approval before publishing") is a
capability granted by the Team plan: with `quantity` greater than `0`, the
organization may hold a content item for approval before it publishes. The
summary reads it as `publishApprovalRequired`.

## The analytics features

`BlowhornAnalyticsHistoryDays` ("Blowhorn analytics history days") is a cap in
days, the way `ImageSizeInDesign` is a cap in bytes: how far back from today a
history read may show, never how much is kept or written. `BlowhornAnalyticsReports`
and `BlowhornAnalyticsRollup` are capabilities, the first for report export and monthly snapshots
(quarterly snapshots, schedules and snapshot shares where `quantity` is `2`; see
[analytics-reports-contract.md](analytics-reports-contract.md)) and the second for totals across
every seat of the workspace. The window, the totals read and the answers that
carry them are in [analytics-history-contract.md](analytics-history-contract.md#the-plan-window).

## The hosted run features

`HostedSending` and `HostedReadings` are capabilities; `HostedSendsPerDay` and
`HostedRunsAtOnce` are caps. A hosted runner may run sending schedules only when
the plan grants `HostedSending` and the organization is under
`HostedSendsPerDay`; it may collect analytics readings when the plan grants
`HostedReadings`, and readings never count against the daily sending amount,
nor does a take that ended without a recorded send attempt
(no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)).
The seed grants both capabilities on every plan. A
plan that has not decided an amount lists `HostedSendsPerDay` and
`HostedRunsAtOnce` with the sentinel `999999999999`; unlisted reads as `0`,
like every cap. See
[hosted-runner-contract.md](hosted-runner-contract.md).

## Consumers

- **The downstream posting client** - `outbox/entitlement.py` parses the organization
  features response and refuses a publish the plan does not cover. It keys on
  the literal strings above.
- **meshery-cloud** - mirrors `FeatureName` as the Postgres `feature_name`
  enum type, serves the two feature endpoints, and seeds plan features from
  `install/content/features.csv` at boot. A value added here needs a
  meshery-cloud migration that extends the Postgres enum before a plan can
  grant it; see meshery-cloud `docs/reference/entitlement.md`.

## A plan miss explains itself

A server that refuses a call because the acting organization's plan does not
include what the call needs answers `403` with a `MeshkitError` body that
carries `planRequirement` (`PlanRequirement` in `v1beta2/core`, mirrored
identically in `v1alpha1/core`). It is never on a permission refusal, so its
presence is how a client tells a plan miss from a missing permission. It says
everything a person, a REST client or a model needs to get past the refusal:

| Field | Meaning |
| --- | --- |
| `organizationId` | The organization whose plan was checked (the acting organization). |
| `feature` | The `FeatureName` value the call needs. Absent when the call needs a plan by name. |
| `featureTitle` | The feature's name in human terms (`x-enumTitles`, `FeatureName.Title` in Go). Present exactly when `feature` is. |
| `currentPlans` | The names of the plans the organization's active or trialing subscriptions are on. Empty when it has none. |
| `eligiblePlans` | The names of the plans that include what the call needs. Empty when no plan offered today includes it. |
| `upgradeUrl` | Where a person changes the plan: the provider's plans page from its configuration, never built from the request's host. Absent when the provider configures none. |
| `upgradeRoles` | The organization roles whose members may change the plan, for example `Organization Admin`. At least one. |

The body's `error` is a sentence built from the same facts, so a client that
reads only `error` still tells the person what is missing and who can fix it.
The generated RTK clients lift the object onto `error.meshkit.planRequirement`
(`withMeshkitErrorTransform`, which drops a malformed one rather than passing
it on), so a UI renders an upgrade explanation instead of a generic error. The
hosted MCP server carries the same object on a tool error whose `code` is
`plan_required` (`McpToolError`, see `docs/mcp-operation-contract.md`, "Tool
errors"). `validation/plan_requirement_contract_test.go` pins the shape and
validates example bodies.

## Adding a value

1. Append it to the `enum` list. Never rename or reorder a published value:
   every consumer compares the literal string, and a renamed value reads as
   "not granted" rather than as an error.
2. Follow the enum's published casing. `FeatureName` was published PascalCase
   and carries `x-enum-casing-exempt: true`, so Rule 8 accepts PascalCase
   additions within v1beta1. A partial casing change inside the version is
   forbidden (`docs/casing-rules.md`).
3. Add its `x-enumDescriptions` entry saying which kind it is: a cap (name the
   sentinel) or a capability (granted when greater than 0). The generators do
   not read this extension; it exists for the published OpenAPI documentation.
   Add its `x-enumTitles` entry, the feature's name in human terms, and the
   same title in `models/v1beta1/feature/feature_name_helper.go`
   (`FeatureName.Title`), which a refusal shows a person (see below).
4. Add it to `validation/feature_name_test.go`, which pins the enum's contents
   and order and fails when a value lacks a description or a title, or when
   `FeatureName.Title` disagrees with `x-enumTitles`.
5. Run `make build` to prove the value generates cleanly. Generated artifacts
   (`models/`, `typescript/generated/`, `typescript/rtk/`) are normally
   committed by automation once the change reaches `master`, not in the PR
   (see `AGENTS.md`, Build). Commit them in the PR only when a downstream
   consumer must pin the PR's own commit for the generated Go constants, as
   meshery-cloud does for the posting-client set; say so in the PR description.
6. Open the meshery-cloud migration and seed change, and point the consuming
   product's client at the new literal.
