# Analytics history contract

Analytics figures accumulate as a time series: one row per subject per day, one
per post per day it is read. This page is the contract for the six `v1beta3`
constructs that keep that history in typed tables, so that a chart or a ranking
reads a bounded range by key and does not filter JSON ledger entries. Every
route is Cloud-only and none is an MCP tool.

The ledger constructs ([analytics-contract.md](analytics-contract.md)) are
unchanged. A server that adopts these tables moves the ledger's rows into them
and decides when its ledger reads stop.

## The tables

| Construct | Table | Key | What a row is |
| --- | --- | --- | --- |
| `metric_subject` | `metric_subjects` | `organizationId`, `id`; unique on `organizationId`, `platform`, `kind`, `externalRef` | A page or profile whose figures are kept |
| `metric_definition` | `metric_definitions` | `platform`, `subjectKind`, `scope`, `key` | A figure a platform can report |
| `metric_daily` | `metric_daily` | `organizationId`, `subjectId`, `day` | A subject's figures for one day |
| `activity` | `activities` | `organizationId`, `id`; unique on `organizationId`, `subjectId`, `platformRef` | A post, video, submission or comment with its latest figures |
| `activity_reading` | `activity_readings` | `organizationId`, `activityId`, `readingDate` | An activity's running figures as read on one day |
| `metric_rollup` | `metric_rollups` | `organizationId`, `subjectId`, `grain`, `periodStart`, `origin`, `windowDays`, `revision` | Stored figures for a week, month, quarter, year or platform-reported window |

A server that creates the tables must hold to these:

- Every key leads with `organizationId`, so that organizations can later be
  spread across database servers. `metric_definitions` is the one exception:
  the catalog is the same for every organization and has no organization.
- `metric_daily` is partitioned by month on `day`, and `activity_readings` by
  month on `readingDate`. OpenAPI cannot express partitioning, so nothing
  generates it.
- `values` (and `latestValues`) is one JSON document per row, keyed by catalog
  key. `values` is a reserved word in SQL, so quote the column.

## The figure catalog

`values` documents are open: a new figure or platform adds catalog rows, never
a column. The catalog is
`schemas/constructs/v1beta3/metric_definition/catalog.json`, embedded in the Go
module. Seed `metric_definitions` from `metric_definition.Catalog()` and read
it back with `listMetricDefinitions`. No route writes it.

A write is validated against the catalog for the subject's platform and kind:
`metric_daily` and `metric_rollups` take `account` keys, `activity_readings`
takes `activity` keys, and an unlisted key answers 400. A figure that was not
reported is absent from `values`, never zero.

`kind` says how a figure combines over time:

| Kind | Meaning | Combining |
| --- | --- | --- |
| `flow` | A day's amount | Adds across days |
| `stock` | A level at a moment | Never adds across days |
| `cumulative` | A running total | The latest reading wins |
| `window` | A period as the platform measured it (a distinct count, a rate, a 30 day total) | Never adds |

`newTotal` stays the net change. `gainedTotal` and `lostTotal` are the gross
gains and losses where the platform reports them.

The ledger's follower history holds three 30 day window figures. Their catalog
keys name the window:

| `analytics_history` field | Catalog key |
| --- | --- |
| `new30d` | `new30d` |
| `impressions` | `impressions30d` |
| `reactions` | `reactions30d` |

`followers` and `following` keep their names. The figures of `follower_metrics`,
`content_metrics` and `activity_metrics` keep their field names. Follower
demographics are not numeric figures of a day and have no rows.

The tables do not hold every `activity_metrics` field: `postType`, `postedBy`,
`audience`, `contentType`, `matched`, `contentRow`, `contentProfile` and
`sourceFile` have no place in them, so a move of those rows leaves them behind.

## Writes

Every write takes a batch, writes all of it or none, answers 400 for a row named
twice, and needs a live member of the session organization, as ledger writes do.
The organization always comes from the session.

- **Subjects** upsert by (`platform`, `kind`, `externalRef`). Deleting a subject
  removes its history.
- **Daily figures and readings** merge by figure: a key the row carries is set
  and the others are kept, so an export and a page read of one day complete each
  other. A row whose `readAt` is older than the stored one only adds keys the
  stored row lacks. `source`, `collector`, `readAt` and `runId` describe the
  latest `readAt` written, not each figure, so rows cannot be deleted or
  filtered reliably by source.
- **Activities** upsert by (`subjectId`, `platformRef`). The server maintains
  `latestValues` and `latestReadingDate` from readings.
- **Rollups** replace the figures of their key. A `computed` rollup is rewritten
  until `closedAt` is set; after that a write that changes it answers 409 and the
  change is a new `revision`. A `reported` rollup is the platform's own figure.

`platformRef` is the post's identifier on its platform:

| Platform | Form |
| --- | --- |
| LinkedIn | `urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>` |
| YouTube | `youtube:video:<id>` |
| Bluesky | `at://<did>/app.bsky.feed.post/<rkey>` |
| X | `x:status:<id>` |
| Hacker News | `hn:item:<id>` |
| Slack | `slack:message:<team>:<channel>:<ts>` |

## Reads

Every read pages by `cursor` and `limit`
([http-api-design.md](http-api-design.md#cursor-paging)) and filters only on
columns. No parameter reads inside `values` or `latestValues`.

Every read needs View Ledger Entries except `listMetricDefinitions`: the catalog
is not organization data, so any signed-in caller reads it and no key is
checked. A keychain-scoped token is refused on that read and on every write,
because those routes check no key
([token-scoping-contract.md](token-scoping-contract.md), rule 3).

| Operation | Route | Range | Order |
| --- | --- | --- | --- |
| `listMetricSubjects` | `GET /api/analytics/metric-subjects` | | `platform`, `kind`, `externalRef` |
| `listMetricDefinitions` | `GET /api/analytics/metric-definitions` | | `platform`, `subjectKind`, `scope`, `key` |
| `listMetricDaily` | `GET /api/analytics/metric-daily` | `since`, `until` on `day` | `subjectId`, `day` |
| `listActivities` | `GET /api/analytics/activities` | `since`, `until` on `publishedAt`, as UTC days | newest first, or by `rankBy` |
| `listActivityReadings` | `GET /api/analytics/activity-readings` | `since`, `until` on `readingDate` | `readingDate`, oldest first; `activityId` is required |
| `listMetricRollups` | `GET /api/analytics/metric-rollups` | `since`, `until` on `periodStart` | the key, without `revision` unless `allRevisions` is true; `grain` is required |

`rankBy` orders activities by one figure of `latestValues` and requires `since`,
which bounds the rows ranked. It is an order, never a filter. A ranked read is
not a snapshot: its order follows figures that readings change, so a row whose
figure changes between two pages can be skipped or read twice. A client that
needs a stable list reads the unranked order or takes the top rows from one
page.
