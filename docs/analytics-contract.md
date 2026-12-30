# Analytics contract

The posting client collects analytics on a computer, or a hosted runner collects
them in the account, and stores them in the organization's ledgers; Cloud
itself collects nothing. This page is the contract for
the typed reads that answer those ledgers, the run records and the activity
result of one content item, and for the compact entitlement summary. Every
operation here is a hosted MCP read (`x-mcp`, `expose: true`).

The typed history tables that keep these figures as a time series have their own
contract: [analytics-history-contract.md](analytics-history-contract.md).

## Where each dataset lives and which operation reads it

| Dataset | Store | Construct | Operation | Route | Scope | Route key |
| --- | --- | --- | --- | --- | --- | --- |
| Follower readings of profiles and pages | ledger `analytics-history` | `v1beta3/analytics_history` | `listFollowerHistory` | `GET /api/analytics/follower-history` | `analytics:read` | View Ledger Entries |
| Per-post reception | ledger `activity-metrics` | `v1beta3/activity_metrics` | `listActivityMetrics` | `GET /api/analytics/activity-metrics` | `analytics:read` | View Ledger Entries |
| Daily page new followers | ledger `follower-metrics` | `v1beta3/follower_metrics` | `listFollowerMetrics` | `GET /api/analytics/follower-metrics` | `analytics:read` | View Ledger Entries |
| Daily page content figures | ledger `content-metrics` | `v1beta3/content_metrics` | `listContentMetrics` | `GET /api/analytics/content-metrics` | `analytics:read` | View Ledger Entries |
| Page follower demographics | ledger `follower-demographics` | `v1beta3/follower_demographics` | `listFollowerDemographics` | `GET /api/analytics/follower-demographics` | `analytics:read` | View Ledger Entries |
| Result of one content item | computed per call | `v1beta3/activity_result` | `getActivityResult` | `GET /api/analytics/activity-results/{contentItemId}` | `analytics:read` | View Ledger Entries |
| Run records | event metadata (category `blowhorn`, action `run`) | `v1beta3/run_record` | `listRuns` | `GET /api/events/runs` | `events:read` | View Events |
| Run summary | computed per call over the run records | `v1beta3/run_record` | `getRunSummary` | `GET /api/analytics/runs/summary` | `events:read` | View Events |
| Run kinds present | computed per call over the run records | `v1beta3/run_record` | `listRunKinds` | `GET /api/analytics/run-kinds` | `events:read` | View Events |
| Entitlement summary | computed per call | `v1beta3/plan` | `getEntitlementSummary` | `GET /api/entitlement/summary` | `account:read` | View Plans |

The metric rows were once described as event metadata. The posting client has
always stored them as ledger entries, because a ledger keeps one entry per key
(a re-import of a day replaces that day) and a replayed event would keep the
first reading. The constructs now say so. Only the run record is event
metadata.

`listRuns`, `getRunSummary` and `listRunKinds` sit under `events:read`, not
`analytics:read`: they read events,
and the Analytics View keychain carries only View Ledger Entries. A scope's
keychain must carry the key its route checks
(`TestHostedMcpScopesCarryTheRouteKey`).

## Record-value constructs

`analytics_history`, the four metric constructs and `run_record` are
record-value constructs ([schema-authoring-reference.md](schema-authoring-reference.md#record-value-constructs-have-no-server-generated-fields)):
the store (a ledger entry or an event) owns the envelope and its timestamps,
so the row has no server-generated field and its `*Payload` carries the same
field set. Writes stay with the store's routes (`recordLedgerEntry`,
`updateLedgerEntry`, `createEvent`); these constructs declare only reads.

**Wire names.** The posting client stores a value in the store's snake_case
column names (`reading_date`, `new_30d`, `run_id`, `duration_s`). The typed
reads answer the construct's camelCase names, mapped mechanically
(`reading_date` to `readingDate`, `new_30d` to `new30d`, `duration_s` to
`durationS`). A server reads a value written in either spelling. A value it
cannot read as the construct (a missing key field, a figure that is not a
number, another organization's `organization_id`) is left out of the answer,
never answered as zeros.

## Filters, order and freshness

The ledger reads filter by `subject` and `platform` (exact), by a `since` and
`until` day (inclusive, on `readingDate`) and by their own keys: `kind` for
follower history, `dimension` for demographics, `activityRef` and
`contentItemId` for reception. `contentItemId` matches the post the item's
`promotion_link` names; an item with no link matches no rows, and an ID that
names no live content item of the organization answers `404`. Rows come
oldest day first, then by the natural key.

Each ledger page carries `latestReadingAt`: the latest `updatedAt` of the
entries matching the filters other than the days and the cursor, or null when
none does. Readings exist only when a computer or a hosted runner collected analytics, so it is
how a model tells stale figures from fresh ones.

`listRuns` filters by `profile`, `platform`, `status`, `kind`, `command` and a
`since` and `until` time (inclusive, on `ts`), newest first. It drops a record
whose `organization_id` differs from its event's organization, and keeps one
of two records with the same (runId, kind, ts, profile, platform). A row's
`note` is one plain sentence beside a run that went through cleanly but did
less than its counts suggest (for example, a page with no invite credits
left), stored in the metadata under `note` like every other field; it is
information, never an error, so the status stays `ok`, and it is null when
the run carried none.

## Run summary and run kinds

`getRunSummary` and `listRunKinds` answer figures over the records `listRuns`
would answer, computed on the server, so a client never downloads run
history to count it. Neither answers a record or a field of one. Both take
`listRuns`' own filter parameters by `$ref`, with the same meaning,
validation, `400` rules, dedupe and organization-mismatch exclusion, and
neither pages.

- `getRunSummary` takes every `listRuns` filter (`profile`, `platform`,
  `status`, `kind`, `command`, `since`, `until`, `scope`) and `groupBy`: one
  or two of `command` (the default), `profile`, `platform`, `host`, `source`
  and `kind`, comma-separated (`groupBy=profile,command`). `totals` and each
  group carry `records` and `dryRuns`, and over the records that are not dry
  runs `outcomes` (fixed keys `ok`, `failed`, `error`, `cancelled`, `noop` and
  `none` for no status), `counts` (the `RunRecordCounts` shape, summed) and
  `earliestTs` and `latestTs`. Dry runs
  are counted apart because they publish nothing; the posting client's
  `analytics operations` leaves them out the same way. Groups come most
  records first, at most 500, with `groupsTruncated`. Two dimensions cover
  the desktop's profile by command view in one call.
- `listRunKinds` takes `kind`, `since`, `until` and `scope` and answers the
  distinct (`kind`, `command`, `platform`) present among records whose
  `command` is not blank, each with `records` (dry runs included) and
  `latestTs`, sorted by command, platform and kind, at most 500, with
  `truncated`. The desktop's activity kinds are its `kind` `run` rows, as
  (`command`, `platform`) pairs.

A grouping by day is not offered: a day depends on the reader's time zone,
and a client that needs one sends `since` and `until` for each day.

## Cursor paging

The ledger reads and `listRuns` page by cursor (`cursor` and `limit` in
`v1beta2/core`, see [http-api-design.md](http-api-design.md#cursor-paging)).
A page answers `nextCursor`; the client sends it back as `cursor` with the
same filters until it is null. `limit` is 1 to 500, 100 by default. A cursor
the server did not issue, or one sent with other filters, answers `400`.
Ledgers grow while a client pages, and an offset page would skip or repeat a
row recorded meanwhile; a cursor does not.

## Run history and the organization scope

`scope` `user` (the default) answers the records of the caller's own runs in
the acting organization. `scope` `organization` answers every member's and
requires organization administration permission (Edit Organization) in the
organization, the rule `getEvents` applies to its own `organization` scope; a
caller without it gets `403`. No scope's keychain carries Edit Organization,
so an OAuth client's token always gets `403` there and reads its person's own
runs. Opening organization-wide runs to AI apps would need a narrow key (for
example View Organization Runs) on the Features & Permissions sheet first.

This rule governs listing every member's runs wholesale. It does not limit
`getActivityResult`, which shows the facts of the one run that delivered or
attempted a single content item (see Activity result).

## Activity result

`getActivityResult` assembles, per call, the result the posting client's
`analytics activity` assembles: one entry per profile and platform with
`delivery`, `reception` and `followerChange`. The join rules are on the
operation: the recorded outcome, and the `post` or `comment` run of that
profile and platform ending closest after the recorded stamp within 6 hours
(60 seconds of slack before); for an item not yet out, the latest failed run
since it was due (the last 30 days when it has no due time);
reception from the latest `activity-metrics` reading whose `activityRef` is
the URN in `promotion_link` (LinkedIn), compared with the median of the same
subject's other activities when at least 3 exist; follower change from the
`analytics-history` reading on or before the delivery day against the first
reading at least 7 days after it. Only run records that match the item
contribute. Anything not collected says so with `collected` false and a
`reason`. `ActivityResult.contentItemId` names the item.

Three optional parameters bound the work and the answer; without them the
result is the one the operation answered before they existed. `limit` (1 to
500, no default) answers the first that many entries in the usual order
(profile, then platform); the response shape does not change, and a result
with exactly `limit` entries may have been cut (`profile` reads any one
entry). `since` and `until` (RFC 3339, inclusive, `since` after `until` is
`400`) narrow the join on top of its own windows: a run record joins only
when its `ts` is within them, and a reception or follower reading only when
its `readingDate` is within their UTC days. A fact outside the range reads as
not collected, never as zero; the item's recorded outcome always counts.

The key is View Ledger Entries (`analytics:read`) for the whole join, the
content item and the run records included. This is intended: the result is
about one item of the organization's own queue, and the run facts it shows
(`runId`, `attemptedAt`, `durationSeconds`, `error`, `fix`) are only those of
the run that delivered or attempted that item, which members already see as
its delivery. The run join is organization-wide and not limited to the
caller's own runs, because one desktop often posts the organization's queue.
It needs neither View Events nor View Content Items.

## Entitlement summary

`getEntitlementSummary` answers, for the acting organization: `plan` (`id`,
`name`, `status` `active` or `trialing`; null with no entitling
subscription), `platforms` (the platform capabilities its plan grants, spelled
as `data.platform`), `browserAutomation`, `scheduler`,
`publishApprovalRequired`, `profiles` (cap and count), `devicesPerSeat`,
`contentItemsPerDay` (the plan's `ContentItemsPerDay` quantity, today's count
of every create whoever made it, `resetsAt`) and `mediaPendingPerMember` (the
plan's `PendingMediaUploadsPerMember` quantity and the caller's pending uploads
whichever caller started them), and `voices`: `included` (the plan's
`BlowhornVoices` quantity, null for no cap (the sentinel quantity is served as null), 0 when none is granted, in which case
every profile the caller can see sits out), `counted`
(the organization's `v1beta3` profiles) and `sittingOutProfileIds` (the ids of
profiles past `included`, the ones added last first, limited to profiles the caller can
see as `getProfiles` shows them, so a hidden profile's id is never listed; empty when
`counted` fits; `counted` stays the organization's total).
`voices` is the count a client enforces once a plan grants `BlowhornVoices`;
`profiles` and `devicesPerSeat` are not limits on such a plan and read 0 when it
does not list those features. A `limit` of
null means no cap. Features are read as `getFeaturesByOrganization` reads them:
absent means not granted (0), the larger of two quantities wins,
`999999999999` is no cap. `publishApprovalRequired` is true when the plan
grants `BlowhornPublishApproval` (quantity above 0), and is the answer the
content item writes use under an inherited policy for a writer without Decide
Content Item Approvals; it stays false until a plan grants publish approval. It
is a plan fact, not computed per caller: a caller who holds that key reads the
same value and, under an inherited policy, is not held; an explicit
`approvalPolicy` of `required` still holds it. The platforms are `Platform` values
(`v1beta3/platform`), and every platform a `FeatureName` can grant is one of
them (`TestEntitlementPlatformsCoverThePlatformFeatures`).

## What a server must do

Cloud serves none of these routes yet: they are declared here first, and the
Cloud analytics work implements them. Until it lands, every operation on this
page is a contract a consumer cannot call. Cloud is to:

- Select from `ledger_entries` where `ledger` is the operation's ledger and
  `organization_id` is the acting organization, map values to camelCase, apply
  the filters and the cursor, and compute `latestReadingAt`.
- Check the route key after organization resolution: View Ledger Entries for
  the analytics reads, View Events for `listRuns`, View Plans for the summary.
  `listLedgerEntries` and `getLedgerEntry` check View Ledger Entries as well.
- Port the activity result join from the posting client and share fixtures
  with it. Apply `limit` to the profiles before the join runs, so entries
  past it are never assembled, and push `since` and `until` into the run
  record and ledger reads as SQL bounds.
- Compute the run summary and run kinds in SQL over the same deduplicated
  records `listRuns` reads (`GROUP BY` over the metadata fields), never by
  reading the rows into the server.
- Compute the summary from the entitling subscriptions, the profile count, the
  organization's daily content item count and the calling member's pending media
  uploads.

## Tests

- `validation/analytics_contract_test.go`: every cursor read's parameters,
  responses and page shape, the shared cursor parameters, the ledger wording
  of the metric constructs, the `listRuns` organization-scope rule, the summary
  platforms, the run summary and run kinds parameters, bounds and templates,
  the `getActivityResult` bounds (optional, no default, response unchanged),
  and a valid and several invalid example bodies for each new response.
- `validation/record_value_constructs_test.go`: payload and entity agree, the
  templates use null for nullable figures, and net figures accept negatives.
- `validation/mcp_operation_contract_test.go`: the tool set, the scope, the
  route key, the `400` and the organization selector of every new read.
