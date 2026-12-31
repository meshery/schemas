# Analytics history contract

Analytics figures accumulate as a time series: one row per subject per day, one
per post per day it is read. This page is the contract for the six `v1beta3`
constructs that keep that history in typed tables, so that a chart or a ranking
reads a bounded range by key and does not filter JSON ledger entries. Every
route is Cloud-only. The reads of subjects, figure definitions, ranked
activities, rollups and workspace totals are MCP tools under `analytics:read`;
the writes and the take-out are not.

The ledger constructs ([analytics-contract.md](analytics-contract.md)) are
unchanged. A server that adopts these tables moves the ledger's rows into them
and decides when its ledger reads stop.

Two further constructs, `analytics_takeout` and `metric_total`, store nothing:
each is a read of what the tables keep. `HistoryWindow`, the object every
windowed read answers, is defined once in `metric_definition`.

## The tables

| Construct | Table | Key | What a row is |
| --- | --- | --- | --- |
| `metric_subject` | `metric_subjects` | `organizationId`, `id`; unique on `organizationId`, `platform`, `kind`, `externalRef` | A page or profile whose figures are kept |
| `metric_definition` | `metric_definitions` | `platform`, `subjectKind`, `scope`, `key` | A figure a platform can report |
| `metric_daily` | `metric_daily` | `organizationId`, `subjectId`, `day` | A subject's figures and ranked top lists for one day |
| `activity` | `activities` | `organizationId`, `id`; unique on `organizationId`, `subjectId`, `platformRef` | A post, video, submission, comment or release with its latest figures |
| `activity_reading` | `activity_readings` | `organizationId`, `activityId`, `readingDate` | An activity's running figures as read on one day |
| `metric_rollup` | `metric_rollups` | `organizationId`, `subjectId`, `grain`, `periodStart`, `origin`, `windowDays`, `revision` | Stored figures for a week, month, quarter, year or platform-reported window |

A server that creates the tables must hold to these:

- Every key leads with `organizationId`, so that organizations can later be
  spread across database servers. `metric_definitions` is the one exception:
  the catalog is the same for every organization and has no organization.
- `metric_daily` is partitioned by month on `day`, and `activity_readings` by
  month on `readingDate`. OpenAPI cannot express partitioning, so nothing
  generates it.
- `values`, `latestValues` and `topLists` are each one JSON document per row,
  keyed by catalog key. `values` is a reserved word in SQL, so quote the column.

## The figure catalog

`values` documents are open: a new figure or platform adds catalog rows, never
a column. The catalog is
`schemas/constructs/v1beta3/metric_definition/catalog.json`, embedded in the Go
module. Seed `metric_definitions` from `metric_definition.Catalog()` and read
it back with `listMetricDefinitions`. No route writes it.

A write is validated against the catalog for the subject's platform and kind:
`metric_daily` and `metric_rollups` take `account` keys, `activity_readings`
takes `activity` keys, and an unlisted key answers 400
([The catalog-key check](#the-catalog-key-check)). A figure that was not
reported is absent from `values`, never zero.

`kind` says how a figure combines over time:

| Kind | Meaning | Combining |
| --- | --- | --- |
| `flow` | A day's amount | Adds across days |
| `stock` | A level at a moment | Never adds across days |
| `cumulative` | A running total | The latest reading wins |
| `window` | A period as the platform measured it (a distinct count, a rate, a 30 day total) | Never adds |

Each catalog row also carries `lookbackDays`, how many days back the platform
still serves the figure (0: only as it stands now). It lets a server tell an
account which figures a profile left unread will lose, and by when; see
[analytics-reports-contract.md](analytics-reports-contract.md#lookback-and-the-unread-profile-email).

`newTotal` stays the net change. `gainedTotal` and `lostTotal` are the gross
gains and losses where the platform reports them.

The figures of a GitHub repository, profile and comment, a GitHub release, a Hacker News user, a Slack channel, Bluesky post views and Instagram:

| Subject | Figures (key, kind) |
| --- | --- |
| GitHub repository (`github`, `page`, `account`) | `stars` (stock), `starsGained` (flow), `visits` (flow), `clones` (flow), `uniqueVisitors` (window), `uniqueCloners` (window), `releaseDownloads` (stock) |
| GitHub repository, counts (`github`, `page`, `account`) | `forks` (stock), `forksGained` (flow), `watchers` (stock; GitHub's `subscribers_count`, never `watchers_count`, which repeats the stars), `openIssues` (stock), `openPullRequests` (stock), `issuesOpened`, `issuesClosed`, `pullRequestsOpened`, `pullRequestsMerged` (flow), `commits` (flow), `contributors` (stock), `communityHealth` (stock, unit `ratio`) |
| GitHub repository, top lists (`github`, `page`, `account`) | `referrers` and `popularPaths` (window, shape `topList`) |
| GitHub profile (`github`, `profile`, `account`) | `publicRepos` (stock), `contributions`, `commitContributions`, `pullRequestContributions`, `reviewContributions`, `issueContributions` (flow), `sponsors` (stock) |
| GitHub comment (`github`, both subject kinds, `activity`) | `reactions` (cumulative), the reactions on a comment Blowhorn posted |
| GitHub release (`github`, `page`, `activity`) | `downloads` (cumulative), the downloads of one release's assets |
| Hacker News user (`hn`, `profile`, `account`) | `karma` (stock) |
| Slack channel (`slack`, `page`, `account`) | `members` (stock) |
| Bluesky post (`bluesky`, both subject kinds, `activity`) | `views` (cumulative), which Bluesky calls approximate |
| Instagram account (`instagram`, both subject kinds, `account`) | `followers` (stock), `views` and `totalInteractions` (flow), `reach` and `accountsEngaged` (window) |
| Instagram media (`instagram`, both subject kinds, `activity`) | `reach` (window), `views`, `likes`, `comments`, `shares`, `bookmarks` (Instagram's saves), `totalInteractions` (cumulative) |
| LinkedIn page, added figures (`linkedin`, `page`, `account`) | `pageViews` (flow), `uniqueVisitors` (window, the distinct members who viewed the page, a key GitHub also uses for its own rows), `premiumButtonClicks` (flow) |
| LinkedIn profile, added figures (`linkedin`, `profile`, `account`) | `profileViewsFromPosts`, `sends` and `clicks` (flow; `clicks` is the member's link clicks, the key a page's own rows use) |
| LinkedIn page post, added figure (`linkedin`, `page`, `activity`) | `uniqueImpressions` (window, the key the page's own rows already use) |

LinkedIn's other rows for a page and a profile, at account and activity scope,
are the ones the catalog already held (followers, impressions, clicks,
reactions, comments, reposts, engagement rates, `reach`, `bookmarks` and the
rest); the figures above are what its API reports beyond them.

Each platform keeps its own figure: `stars`, `karma` and `members` never share the
`followers` key, so a chart never mixes a level of stars with a count of
followers. `uniqueVisitors`, `uniqueCloners`, `reach` and `accountsEngaged` are
distinct counts for one day and never add across days; GitHub reports `visits`,
`clones` and their unique counts for the last 14 days only. A post's `reach` is
a window figure, like LinkedIn's: a distinct count since posting that is never
added or differenced across readings. A `release` activity carries `downloads`.

`forksGained` counts forks from the forks that still exist, as `starsGained` counts
stars, so a deleted fork is never subtracted. `communityHealth` is GitHub's
health percentage as a fraction, 0.85 for 85%. Each GitHub figure keeps GitHub's
own word in `platformName`: `Forks`, `Watchers`, `Open issues`, `Referring
sites`, `Popular content`. `contributions` is the total of GitHub's
contribution graph for the day. The four kinds of contribution are four of its
parts and need not add up to it: the graph also counts repository creation and
private contributions, so a chart never stacks them as the total.

### Top lists

A figure whose catalog `shape` is `topList` is a ranked list of a window, not a
number, so it is kept in a row's `topLists` document (on `metric_daily`
and its payload) and never in `values`. Like `values`, the Go type of `topLists`
is `core.Map`, so it stores as one JSON column; the TypeScript types carry the
shape. A row without `shape` is a `number`.
A `MetricTopList` carries `windowStart` and `windowEnd` (days), and `entries`,
at most 10, largest `count` first; an entry is `name`, `count` and, when the
platform reports one, `uniqueCount`. A top list is a window figure: it never
adds across days, `listMetricTotals` leaves it out like every window figure,
and a key a write carries replaces the whole list, with no merge of entries,
under the same `readAt` rule as `values`: a row whose `readAt` is older than the
stored one adds only the lists the stored row lacks. Rollups and totals carry no
top lists. A write is validated against the catalog: a `topLists` key must be a
`topList` row and a `values` key a `number` row. The first two are the
repository's `referrers` (referring sites, `name` the site) and `popularPaths`
(`name` the path), from GitHub's 14 day traffic report, with `uniqueCount` the
unique visitors.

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

An `activity` carries the descriptive fields of an `activity_metrics` row:
`postType`, `postedBy`, `audience`, `contentType`, `contentRow`,
`contentProfile` and `sourceFile`. The first six are null until a source names
them, then keep the last value named; `sourceFile` is omitted when the row did
not come from a file export.
They sit on the activity, not on its readings. `matched` has no place in the
tables.

## Subject references

A subject's `externalRef` is the platform's stable identifier, never a name that
can change. Two forms the tables fix:

| Subject | `platform` / `kind` | `externalRef` |
| --- | --- | --- |
| A GitHub repository | `github` / `page` | `github:repo:<repository id>` |
| A Slack channel | `slack` / `page` | `slack:channel:<team>:<channel>` |

`<repository id>` is GitHub's numeric repository ID, `<team>` the Slack workspace
ID and `<channel>` the channel ID. A repository's `displayName` is its
`owner/name`, which changes without making a new subject.

## Writes

Every write takes a batch, writes all of it or none, answers 400 for a row named
twice, and needs a live member of the session organization, as ledger writes do.
The organization always comes from the session.

- **Subjects** upsert by (`platform`, `kind`, `externalRef`). Deleting a subject
  removes its history.
- **Activities** carry the title's provenance: a row that carries `title` without both `titleSource` and `titleReadAt`, or either of them without `title`, answers `400` and writes nothing, so no title is stored that a limit cannot reach; a write whose `titleReadAt` is older than the stored one keeps the stored three; a join moves the three together, taking them from the row with the newer `titleReadAt`. A row with no `title` keeps all three.
- **Daily figures and readings** merge by figure: a key the row carries is set
  and the others are kept, so an export and a page read of one day complete each
  other. A row whose `readAt` is older than the stored one only adds keys the
  stored row lacks. A daily row's `topLists` merge by key the same way, a carried
  key replacing its whole list. `collector`, `readAt` and `runId` describe the
  latest `readAt` written, not each figure. `source` does too, except that a row
  any write of which came from a source with a storage limit for the subject's
  platform and kind keeps that source (the shortest limit when several have one),
  so an API day later extended by an export is still deleted at its limit and left
  out of the take-out. A write of another source to such a row only adds the keys such a row lacks and moves none of its
  `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other
  source never overwrites them.
  Known limit: a row has one `readAt`, so a later write that adds only some figures moves it and the
  one-year limit then keeps the figures of the earlier write longer than it should. Writers send every limited figure of a day together; a read time for each limited figure is a separate change.
- **Activities** upsert by (`subjectId`, `platformRef`). The server maintains
  `latestValues` and `latestReadingDate` from readings. `ActivityPayload`
  takes the seven detail fields above, all optional. The six nullable detail
  fields keep the stored value when the payload omits them or sends null;
  `sourceFile` takes no null, so a null `sourceFile` is refused; an omitted or
  empty `sourceFile` means the row came from no file and keeps the stored
  value. A page read, which never carries the export-only fields, does not
  clear what an export stored, as an export and a page read of one day complete
  each other in readings.
- **Rollups** replace the figures of their key. A `computed` rollup is rewritten
  until `closedAt` is set; after that a write that changes it answers 409 and the
  change is a new `revision`. A `reported` rollup is the platform's own figure.

### The write window

A server keeps a bounded span of days, so it refuses a write that names a day
outside it: the day would be deleted by retention, or would open storage for a
month far ahead. The span is the server's rule, the same for every caller,
organization and plan, and a server may change it.

| Write | Refused with 400 when |
| --- | --- |
| `upsertMetricDaily` | a row's `day` is before `firstDay` or after `lastDay` |
| `upsertMetricRollups` | a row's period ends before `firstDay` or starts after `lastDay` |

One such row refuses the whole batch, like every other refusal. So a collector
leaves those rows out before it writes, and it learns the span from the server
and copies no retention rule: the capabilities document
(`GET /{version}/capabilities`, `v1beta3/provider_capability`) carries
`analyticsWriteWindow`, from contract 1.4.

| Field | Meaning |
| --- | --- |
| `firstDay` | The earliest day a write may name, inclusive. |
| `lastDay` | The latest day a write may name, inclusive. It lies ahead of today (UTC), because a platform's reporting day can be ahead of UTC. |

Both are UTC days worked out when the document was answered, and both move as
days pass. A client reads the window once per run and does not keep it across
runs. A run that crosses midnight UTC can hold a row the window took when it
was read and no longer takes, most often when a new month moves `firstDay`
forward by a month. A client whose write is refused for a row's date reads the
window again, leaves out the rows now outside it and sends the rest. A server
that predates contract 1.4 omits the field; a client then falls
back to the window it was built with (the first day of the month 24 months
before the current one, through today plus 31 days, the span the account
service keeps at contract 1.4).

The write window is not the plan window below: `historyWindow` says what a plan
lets a read show and never limits a write.

`platformRef` is the post's identifier on its platform:

| Platform | Form |
| --- | --- |
| LinkedIn | `urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>` |
| YouTube | `youtube:video:<id>` |
| Bluesky | `at://<did>/app.bsky.feed.post/<rkey>` |
| X | `x:status:<id>` |
| Hacker News | `hn:item:<id>` |
| Slack | `slack:message:<team>:<channel>:<ts>` |
| GitHub | `github:release:<repository id>:<release id>`, kind `release` |
| Instagram | `instagram:media:<id>` |
| GitHub comment | `github:comment:<repository id>:<comment id>`, kind `comment` |

A post a platform names more than one way is one row. `platformRefAliases` on
an activity holds the post's other addresses, in the same forms, and a read by
`platformRef` finds the row by its `platformRef` or any alias. A LinkedIn post
holds the address written first as `platformRef` (`urn:li:activity:<id>`,
`urn:li:share:<id>` or `urn:li:ugcPost:<id>`) and its other addresses as aliases, so a
collector that knows the post by any of them writes and reads the same row. The
addresses of a post only accumulate: a write adds every address it carries other than
the stored `platformRef`, its `platformRef` too when the row was matched through an
alias, and removes none, and a write whose addresses match two stored activities of the
subject joins them in the same transaction. Every matched row joins the oldest by `createdAt`, which is kept
with its `id` and `platformRef`. A reading date both rows hold keeps one reading under the `readAt`
rule above (the newer `readAt` wins); the other readings and every address move onto the kept row,
which keeps its own fields and takes the others' only where its own are empty. Its `latestValues` and
`latestReadingDate` are recomputed from the readings it then holds, and the other rows are deleted. A write or a join that would leave a row with more than 8 aliases answers `400` and writes nothing. A write that names its
own `platformRef` among its aliases answers `409`. The field is generic and no platform needs it.

`<repository id>`, `<release id>` and `<comment id>` are GitHub's numeric IDs, which survive a
rename or a transfer of the repository, and `<id>` is the media's Instagram ID. A
`<comment id>` is the ID of the comment on an issue or pull request that Blowhorn posted.

### The catalog-key check

Each typed write that carries figures checks every key of every row before it
stores anything, against the catalog rows of the subject's `platform` and
`kind`:

| Write | Scope | `values` keys | `topLists` keys |
| --- | --- | --- | --- |
| `upsertMetricDaily` | `account` | `number` figures | `topList` figures |
| `upsertActivityReadings` | `activity`, for the activity's subject | `number` figures | none: the payload has no `topLists` |
| `upsertMetricRollups` | `account` | `number` figures | none: a rollup carries no top lists |

A refused key answers 400 and nothing of the batch is written. The 400 names
each refused key, the document it sat in (`values` or `topLists`) and one of
three reasons:

| Reason | Meaning |
| --- | --- |
| `unlisted` | No catalog row has the key for that platform, subject kind and scope. A key of another platform, of the other subject kind or of the other scope is unlisted. |
| `notANumber` | The key sat in `values` and its row is a `topList`. |
| `notATopList` | The key sat in `topLists` and its row is a `number`. |

The check is in the Go module, so a server does not write its own:
`metric_definition.EmbeddedCatalogIndex()` indexes this release's catalog
(`metric_definition.NewCatalogIndex(rows)` indexes the rows a store reads back
from `metric_definitions`), and `CheckKeys` on `MetricDailyPayload`,
`ActivityReadingPayload` and `MetricRollupPayload` checks a row at its write's
scope. It returns nil or a `*metric_definition.KeysRefusedError` whose
`Refused` lists every refused key, `values` first, then by key; the server
answers that error as the 400, with its message as the text. The server finds
the platform and kind from the row's subject, or from the subject of a
reading's activity.

A collector built against a newer catalog than the server's is refused for the
keys the server does not have yet, so the server takes a schemas release
before a collector sends that release's new keys.

### Which write carries each figure

No ledger carries the figures added for GitHub, Hacker News, Slack, Bluesky
post views and Instagram: the typed writes are their only path. A collector
sends, in order, the subject, then its day, then its activities and their
readings:

| Figure | Subject row (`upsertMetricSubjects`) | Figure row |
| --- | --- | --- |
| A GitHub repository's counts, traffic, `referrers` and `popularPaths` | `github` / `page`, `externalRef` `github:repo:<repository id>` | One `upsertMetricDaily` row a day: numbers in `values`, the two lists in `topLists` |
| A GitHub release's `downloads` | The repository's subject | `upsertActivities` with `kind` `release`, then an `upsertActivityReadings` row a day read |
| A GitHub comment's `reactions` | The repository's subject, or the `github` / `profile` subject that posted it | `upsertActivities` with `kind` `comment`, then a reading |
| A GitHub profile's repositories, contributions and sponsors | `github` / `profile` | One `upsertMetricDaily` row a day |
| A Hacker News user's `karma` | `hn` / `profile` | One `upsertMetricDaily` row a day |
| A Slack channel's `members` | `slack` / `page`, `externalRef` `slack:channel:<team>:<channel>` | One `upsertMetricDaily` row a day |
| An Instagram account's figures | `instagram` / `page` or `profile` | One `upsertMetricDaily` row a day |
| An Instagram media's figures | The account's subject | `upsertActivities` with `kind` `post`, then a reading |
| A Bluesky post's `views` | `bluesky` / `page` or `profile` | `upsertActivities` with `kind` `post`, then a reading |

`schemas/constructs/v1beta3/metric_definition/write_examples.json`, embedded in
the Go module and read with `metric_definition.WriteExamples()`, holds
worked writes that cover every line above, one per subject: the subject row,
its daily rows, and its activities with their readings. `subjectId` and
`activityId` there stand for the ids the subject and activity writes answer.
Together the examples carry every key of the figure table in
[The figure catalog](#the-figure-catalog). A server's tests replay them to
prove that its writes accept each key, and change one key to prove the 400.

### Which credential read a day

A daily row's optional `readWith` (`MetricReadWith`) names the kind of credential
the row's latest read used, for a platform that can be read with more than one:

| `readWith` | The latest read used |
| --- | --- |
| `app` | The platform's app installed on the account, such as a GitHub App installation |
| `personal_access_token` | A person's personal access token |

- The enum is closed: any other value answers 400.
- It names a kind of credential, never a token, a token's prefix or its name.
- A collector omits it where the subject's platform is read with one kind of
  credential, and a row stored before the field reads without it.
- Like `source` and `collector`, it is that of the latest `readAt` written, not
  of each figure: a figure the row keeps from an earlier read may have been read
  with the other kind. When the latest write carries none, the row reads without
  it, so the field never names the credential of an older read.
- It is kept per row, so one run that reads some GitHub organizations with the
  app and others with a token records each repository's own kind.

A collector learns from the server whether it may send `readWith`: the
capabilities document (`GET /{version}/capabilities`,
`v1beta3/provider_capability`) answers `contractVersion` 1.5 or a later minor
of major 1 when `upsertMetricDaily` accepts and stores the field and the daily
reads return it. Contract 1.5 adds no field to that document. To a provider
that answers an earlier version, or none, a collector sends the row without
`readWith`: the row declares no other fields, so a server that predates 1.5
can answer 400 for it and refuse the whole batch.

## Reads

Every read pages by `cursor` and `limit`
([http-api-design.md](http-api-design.md#cursor-paging)) and filters only on
columns. No parameter reads inside `values` or `latestValues`.

Every read needs View Ledger Entries except `listMetricDefinitions`: the catalog
is not organization data, so a signed-in caller reads it with no key checked.
A keychain-scoped token is accepted on that read only when its keychain holds
View Ledger Entries (the hosted tools call it that way), and is refused on every
write, because those routes check no key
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

## Storage limits

A platform can limit how long what it reported may be kept, and that limit is
data, not a table. `schemas/constructs/v1beta3/metric_definition/storage_limits.json`,
embedded in the Go module and read with `metric_definition.StorageLimits()`,
holds one `StorageLimit` per (`platform`, `subjectKind`, `source`, `data`):
`data` is `figures` (the numbers of the subject's daily rows, activities, readings and
rollups, so a sum computed from them goes with them) or
`title` (the text kept in an activity's `title`), `source` is how it was
obtained (`api`, `export` or `page`), and `amount` with `unit` (`months` or
`years`) say how long. `exportable` is false where the platform lets the data be shown only inside
Blowhorn (see [Take-out](#take-out)), and `basis` says whether the limit is the
platform's term or the owner's choice. `Cutoff(now)` is the instant before
which a deletion removes the covered data; a row is compared on its `readAt`, and
a rollup or an activity's `latestValues` on the newest `readAt` of the rows it is
computed from. An activity's `title` is compared on its `titleReadAt` when its `titleSource` is the limit's `source`: the writer sets both with the title, a write without a title leaves them alone, so an upsert or a recomputed `latestValues` never keeps a title past its limit, an API title with no readings is covered, and an export title is never deleted by an API limit. A title with no `titleSource` is covered by no limit; only a title stored before the field existed has none, since a write cannot omit it. The deletion clears the title, `titleSource` and `titleReadAt` together. The deletion runs at least once a day, so a row is gone no later than one
day after `Cutoff(now)` passes it; months and years are calendar units. A frozen
report snapshot's copy of the figures and post titles a limit covers goes with
them, and a report document, so a snapshot, carries none of what a limit whose
`exportable` is false covers. Where no row matches, no platform limit applies and the server's own
rule on keeping does. `metric_rollups` and `activities` have no source column, so a
rollup, or an activity's `latestValues`, counts as read from a source when any row it
is computed from carries it: the deletion recomputes them from the rows that
remain, and the take-out leaves such rows out.

| Platform | Subject | Source | Data | Kept | Basis |
| --- | --- | --- | --- | --- | --- |
| `linkedin` | `page` | `api` | `figures` | 1 year | LinkedIn's page reporting terms |
| `linkedin` | `page` | `api` | `title` | 6 months | LinkedIn's terms for page post text |
| `linkedin` | `profile` | `api` | `figures` | 2 years | The owner's choice, the same keeping as every other reading |

A person's own LinkedIn figures from the API are kept two years, like every other reading, and are kept as history in the tables. A limit of the API does not cover a
file the person exported, nor any day or reading no limited source wrote; a day a limited source
wrote keeps that source when an export later extends it, so the export's figures on that day are
deleted at the API limit and left out of the take-out with it. The plan window below governs what
is shown, not what is kept.

## The plan window

What an organization may see is its plan's `BlowhornAnalyticsHistoryDays`, a
cap in days (two years on every plan at first; Free's 30 days is set only after an app explains the window). What is kept is a separate
rule of the server: every reading is kept up to two years on every plan. The
store enforces the window on read; the engine and the apps only explain it.

Every history read answers a `historyWindow` beside its rows: `listMetricDaily`,
`listActivities`, `listActivityReadings`, `listMetricRollups` and
`listMetricTotals`.

| Field | Meaning |
| --- | --- |
| `days` | The organization's `BlowhornAnalyticsHistoryDays`. |
| `earliestShown` | Today (UTC) minus `days`, never before 1970-01-01 (an unlimited `days` answers 1970-01-01). No row dated before it is returned, whatever `since` asked for. |
| `earliestKept` | The earliest day kept for what the read selects, whatever the window; null when nothing is kept. It tells a client how much history waits. |
| `narrowed` | True when the window hid rows the range would have reached: a kept row for the read's subjects falls inside `since` and `until` and before `earliestShown`. |
| `followersAtStart` | The follower level as of the window's first day, as one figure: the sum over the subjects the read selects of each one's newest `followers` reading on or before `earliestShown`; null when none has one. A chart starts from it though the days before are hidden. |

The date a row is held to is the date the read ranges on: `day`, `publishedAt`
(as a UTC day), `readingDate` and `periodStart`. An activity with no `publishedAt` is held to the UTC day its row was first stored (`createdAt`), so it is shown or hidden like a post of that day. A period that starts before
`earliestShown` is hidden whole, never trimmed.

Rules:

- Writes are never windowed by the plan. A collector on a Free account stores
  what the platform returns, up to the cap of what is kept
  ([The write window](#the-write-window)).
- A feature a plan does not list is not granted
  ([feature-entitlement-contract.md](feature-entitlement-contract.md)), so an
  organization without `BlowhornAnalyticsHistoryDays` has `days` 0 and sees
  nothing before today. A client reads `days` from the answer, not from the plan.
- The take-out and the figure catalog and subjects reads are not windowed and
  carry no `historyWindow`. Subjects and definitions are not dated.
- The hosted MCP tools and the CLI use the same reads, so they get the same
  window.

## Take-out

`listAnalyticsTakeOut` (`GET /api/analytics/take-out`) returns everything kept
for the organization, raw, on every plan, never windowed, except what a platform
lets be shown only inside Blowhorn: a `StorageLimit` with `exportable` false
(today a person's own LinkedIn figures from the API) names a platform, subject
kind and source, and the take-out returns none of that subject's rows read from
that source. A rollup or an activity counts as read from a source when any row
it is computed from carries it. Reports leave them out too. `table` (required)
picks one of `metricSubjects`, `metricDaily`, `activities`, `activityReadings`
and `metricRollups`; the answer carries that table's array and the others are
absent. Rows come in the order of the table's key and `nextCursor` pages by that
key. `limit` caps a page; `since` and `until` bound the table's dated column
(`day`, `publishedAt`, `readingDate`, `periodStart`), and on `metricSubjects`,
which is not dated, they answer 400. `metricRollups` answers every revision. The
figure catalog is not organization data and is not part of it. Needs View
Ledger Entries; a 404 means the organization is not the caller's and a 409 asks for `X-Current-Orgid`, as on every history read; it is not an MCP tool, because a model should not be able to
copy the whole history out.

## Workspace totals

`listMetricTotals` (`GET /api/analytics/metric-totals`) answers one row a period
for one `grain` (`week`, `month`, `quarter` or `year`), summed across subjects
from stored `computed` rollups, oldest period first. `platform` and `subjectId`
narrow the subjects. It is windowed and carries `historyWindow`.

| Figure kind | In a total |
| --- | --- |
| `flow` | Summed over subjects |
| `stock` | Summed: levels add at one moment |
| `cumulative` | Summed: each subject's latest value |
| `window` | Never summed: left out of `values` and named in `unaddable` |

`reported` rollups are not summed. A row says how complete it is: `subjects`
contributed, with `daysCovered` of `daysExpected` summed, and `closed` is true
when every contributing rollup revision is closed (a later revision can still
change the total). A figure no subject reported is absent,
never zero. The read needs `BlowhornAnalyticsRollup` above 0 on the plan, else
`403` with `planRequirement`
([feature-entitlement-contract.md](feature-entitlement-contract.md)).

## The plan features

| Feature | Kind | Seeded as |
| --- | --- | --- |
| `BlowhornAnalyticsHistoryDays` | Cap, in days | 730 on every plan at first; Free 30 once the app explains the window, Solo and Team stay 730 |
| `BlowhornAnalyticsReports` | Capability: report export and monthly snapshots; quarterly snapshots, schedules and snapshot shares where quantity is 2 | Solo 1, Team 2 |
| `BlowhornAnalyticsRollup` | Capability: figures across every seat of the workspace | Team 1 |

The seeds are the server's, not the schema's. `BlowhornAnalyticsReports` gates
the report, snapshot, schedule and share routes of
[analytics-reports-contract.md](analytics-reports-contract.md).

## MCP

The tools, all under `analytics:read` (View Ledger Entries) and read-only:
`listMetricSubjects`, `listMetricDefinitions`, `listActivities` (the ranked
list, through `rankBy`), `listMetricRollups` and `listMetricTotals`. The daily
reads (`listMetricDaily`, `listActivityReadings`), every write and the take-out
carry no `x-mcp`. A tool gets the same `historyWindow` as the HTTP read.

`listMetricDefinitions` read no key and refused every keychain-scoped token. A
hosted tool's token is keychain-scoped, so the read now accepts a scoped token
whose keychain holds View Ledger Entries and refuses any other; it also
accepts `X-Current-Orgid`, which selects the organization whose token is
checked and changes nothing in the answer. A caller without a scoped token
reads as before. The tool lint requires the header on every tool.
