# Analytics reports contract

Formatted analytics reports, the snapshots that freeze them, scheduled delivery
by email, sharing a snapshot with named addresses, and the early warning when a
profile goes unread. Five `v1beta3` pieces, all additive to the
[analytics history](analytics-history-contract.md) they read from. Every route is
Cloud-only except where it says otherwise.

| Construct | Route | What it is |
| --- | --- | --- |
| `analytics_report` | `GET /api/analytics/reports` (`getAnalyticsReport`) | The report document, built at request time from stored periods; JSON, CSV or PDF |
| `analytics_snapshot` | `GET /api/analytics/snapshots` (`listAnalyticsSnapshots`), `GET /api/analytics/snapshots/{snapshotId}` (`getAnalyticsSnapshot`) | The report of one closed month or quarter, frozen |
| `report_schedule` | `/api/analytics/report-schedules` (`listReportSchedules`, `createReportSchedule`) and `/{reportScheduleId}` (`getReportSchedule`, `updateReportSchedule`, `deleteReportSchedule`) | A standing order to email a report |
| `snapshot_share` | `/api/analytics/snapshot-shares` (`listSnapshotShares`, `createSnapshotShare`), `PUT /{snapshotShareId}` (`revokeSnapshotShare`), `GET /api/analytics/shared-snapshots/{snapshotShareId}` (`openSharedSnapshot`) | One named address that may open one snapshot |
| `metric_definition` | `lookbackDays` on each catalog row | How long a platform keeps a figure readable |
| `user` | `Preference.unreadProfileEmail` | The switch for the unread-profile email |

Nothing here changes an existing field, enum value or route. The only addition to
an existing schema is `MetricDefinition.lookbackDays`, required on a catalog
row, and `unreadProfileEmail`, optional on a preference.

## The report document

`AnalyticsReport` is not stored. One request reads the stored periods and totals
once, so the JSON, CSV and PDF of a request agree.

- `grain` is `month`, `quarter` or `year`; the periods are those starting from
  `since` to `until`, at most 40.
- `scope.kind` is `workspace` (every subject of the organization) or `profile`
  (the subjects of `scope.profileId`, with `profileName`).
- `subjects[]` is one row per subject with its stored periods. Each period cites
  the `revision` of the `computed` rollup it was read from and whether that
  revision was `closed`. A period a subject has no rollup for is absent, never
  zero.
- `coverage` counts subjects, periods (closed and open) and days covered over
  days expected, so a reader sees what the figures rest on.
- `totals[]` is one `MetricTotal` per period, summed by the rules of
  `listMetricTotals`; figures that cannot add are named in `unaddable`.
- `topActivities` lists at most 10 posts per subject and nothing of a post beyond
  its identifier, title, link, ranking key and value. Which figure ranks them is
  below, under [Top activities](#top-activities).
- `historyWindow` says what the plan let the read show. A report never shows a
  period starting before `historyWindow.earliestShown`.

CSV is a header, then one line per subject and period: `platform`,
`displayName`, `periodStart`, `revision`, `closed`, `daysCovered`,
`daysExpected`, then one column per figure key in the report, sorted by key. A
figure a period lacks is an empty cell. A `csv` answer that would be longer than
its `text/csv` `maxLength` answers 400: ask for a shorter range, one profile, or
`json` or `pdf`. The `format` query chooses the format; `Accept` does not.

Plan gates: the read needs `BlowhornAnalyticsReports` above 0 (403 with
`planRequirement`); `workspace` scope also needs `BlowhornAnalyticsRollup` above
0. Authorization is View Ledger Entries in the session organization.

### Top activities

Every provider ranks a subject's posts the same way, so two providers answer the
same list for the same stored posts.

1. The posts are the subject's posts held to a day of the report's range: the
   UTC day of `publishedAt`, else the UTC day the post was stored. A day before
   `historyWindow.earliestShown` is outside the range.
2. The candidate figures are the subject's entry in
   `schemas/constructs/v1beta3/analytics_report/top_activity_ranking.json`,
   keyed by `platform` and `subjectKind`, in order of preference. Each is a
   `cumulative` figure of `activity` scope that the
   [metric catalog](analytics-history-contract.md) lists for that platform and
   kind: reach first (views, impressions or downloads), then engagement. A
   window figure (`reach`) or a ratio (`engagementRate`) describes a span, not
   how far a post travelled, so none is listed.
3. A post carries a figure when its latest value of that key is a number. The
   ranking figure is the candidate the most of the posts carry; on a tie, the
   earlier one in the entry. One list therefore never compares two units, and a
   figure a few posts gained late does not shrink the list to those few.
4. Posts that carry the ranking figure are ordered by its latest value, largest
   first, then by `platformRef` in byte order; the first 10 are listed, each
   with that figure as `key`. A post without it is not listed.
5. A subject whose platform and kind have no entry, or none of whose posts
   carries a candidate, answers `topActivities: []`.

For example, a LinkedIn page whose 12 posts of the range all carry `likes` and 3
carry `impressions` ranks by `likes`, since more posts carry it. A LinkedIn
profile never ranks by `views`: the catalog lists no `views` for a profile's
posts, so its entry is `impressions`, then `likes`.

`validation/analytics_reports_contract_test.go` fails when an entry names a key
the catalog does not list as a cumulative activity figure of its platform and
kind, lists a reach figure after an engagement figure, or when a platform and
kind with such figures has no entry. A new platform or post figure in the catalog
adds or changes an entry here in the same change.

## Snapshots

When a month or a quarter closes, the account service freezes its report in the
pass that closes the period and keeps it. A snapshot is taken once and never
rewritten: a later revision of a stored period leaves the snapshot citing the
revision it froze, which is how a report sent in January reads the same in June.

- `grain` is `month` or `quarter`. The service takes months where the plan's
  `BlowhornAnalyticsReports` quantity is above 0 and quarters where it is 2.
  It takes a `workspace` snapshot only where `BlowhornAnalyticsRollup` is above 0,
  the same gate as a `workspace` report; it takes one per profile either way.
- `report` is the frozen document with every period closed and no
  `historyWindow`; `revisions[]` repeats each subject's cited revision.
- A snapshot is not windowed by the plan's history days, and no operation writes
  one, so it has no payload schema.
- Rows are unique on (`organizationId`, `scope.kind`, `scope.profileId`, `grain`, `periodStart`); a `workspace` scope has no `profileId`. The profile name inside `scope` can change and is never part of the key.
- `listAnalyticsSnapshots` answers `AnalyticsSnapshotSummary` rows (no report document), so a page stays small, newest `periodStart` first, then `quarter` before `month`, then by `id`; `getAnalyticsSnapshot` returns the whole snapshot.
- Stored columns: `scope` and `report` (snapshot) and `scope` and `lastSend` (schedule) are JSON columns whose object types carry generated `Scan` and `Value`; `recipients` and `unsubscribed` are text arrays (`pq.StringArray`); the snapshot's `revisions` is derived from `report` and is not a column.

## Report schedules

A schedule has a `cadence` (`monthly` or `quarterly`), a `sendDay` (1 to 28, UTC),
a `format` (`pdf`, `csv` or `both`), a `scope` and 1 to 10 `recipients`, each
address once. Each send is the report of the period that ended before the send
day. The service checks schedules hourly and sends over the product mail path
only, never the marketing sender.

`lastSend` records the latest send as `sent` or `failed`, with the period and
the failure reason. Each report mail carries an unsubscribe link; an address that
followed it (`unsubscribeReportSchedule`, an unauthenticated operation that takes the link's secret in the `X-Report-Unsubscribe-Token` header; the mail's link opens a page of the app that calls it) is listed in `unsubscribed`, stays in `recipients` (so it still
counts toward the limit) and receives nothing. It stays in `unsubscribed` for the
life of the schedule, even when an update drops it from `recipients`, so adding it
back does not mail it again. An address is matched against `unsubscribed` ignoring
case, like the limit on `recipients`. A new schedule starts with an empty list. A schedule is created with
`ReportSchedulePayload`, which carries none of the server-owned fields; its scope
is `ReportScheduleScopePayload` (`kind` and `profileId` only), so the server derives
`profileName`. An
organization keeps at most 20 schedules (409 past that). `nextSendAt` is null while the schedule is paused (`enabled` false). Both create operations also answer 409 with `organization_selection_required` and `choices[]` when no organization is named and more than one qualifies. Scheduled delivery needs
`BlowhornAnalyticsReports` of 2.

## Snapshot shares

A share names one address and one snapshot. The server mails that address a link
carrying a secret; the secret is returned by no read, is stored only as a digest
and is sent back in the `X-Snapshot-Share-Token` header, never in a path or
query. A share ends at `expiresAt`, always 30 days after it was created and set by the server, or when
it is revoked (`revokeSnapshotShare`, a state change that cannot be undone; a new
share is the way back).
The open answer declares `Cache-Control: no-store`, so no cache keeps a snapshot past a revoke or expiry.

`openSharedSnapshot` and `unsubscribeReportSchedule` are the two routes that need no session. It answers a
`SharedSnapshot`, a shape of its own rather than the report document: the
period, its figures, profile names and top posts, each platform and figure
with the name and format to show it by. It carries no subject,
profile, organization, snapshot or revision identifier, no credential, run
record, other period, later day or recipient. A wrong token, an expired share, a revoked share and an unknown id all
answer the same 404. The route is rate limited by caller address.

### Names and formats in a shared snapshot

The person who opens a share has no account and no catalog, so the answer names
everything it shows. A page that renders it keeps no name table of its own and
never shows a catalog key or a raw platform value.

- `subjects[].platformDisplayName` is the platform as it is written for a
  reader (LinkedIn, Hacker News): the `x-enumTitles` entry of `Platform`
  ([platform contract](platform-contract.md#titles)).
- `subjects[].figures` is the legend of the subject's figures, one
  `SharedSnapshotFigure` (`key`, `scope`, `displayName`, `kind`, `unit`) per key
  of `values` at scope `account`, then one at scope `activity` for the key its
  `topActivities` are ranked by. Each is read from the catalog row of the
  subject's platform and kind: `displayName` is the row's `platformName`, and
  `kind` and `unit` are the row's own. Entries are ordered by `scope`, then
  `key`. A key the catalog no longer lists has no entry.
- `totalFigures` is the same legend for `totals`: one entry per key of its
  `values` and of its `unaddable`, at scope `account`, ordered by `key`.
  Platforms name one key differently, so an entry's `displayName` is each
  distinct name the subjects reporting the key give it, once, in the order of
  `subjects`, joined by ` / `; its `kind` and `unit` are those of the first
  such subject. It is empty when `totals` is empty.

`unit` says how to format a value: `count` is a whole number, `ratio` a fraction
shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration. `kind`
says how the value reads for the period: `flow` is the amount over it, `stock`
the level at its end, `cumulative` a running total at its latest reading and
`window` a figure the platform measured over a span.

For example, a snapshot of a LinkedIn page and a YouTube channel lists
`followers` as Followers under the first and Subscribers under the second, and
as "Followers / Subscribers" in `totalFigures`; `engagementRate` of 0.047 has
unit `ratio` and is shown as 4.7%. The worked answer is
`schemas/constructs/v1beta3/snapshot_share/shared_snapshot_example.json`, and
`validation/analytics_reports_contract_test.go` fails when it stops being a
valid `SharedSnapshot` or its legends stop matching the catalog.

A server fills the legends from `metric_definition.Catalog()` and
`Platform.Title()` of the Go module; a TypeScript client that needs a platform
name elsewhere reads `PlatformTitles`.

Each consumer must hold these: compare the token in constant time; never log it;
return nothing from `openSharedSnapshot` that is not in `SharedSnapshot`; fill
`platformDisplayName`, `figures` and `totalFigures` by the rules above.

## Lookback and the unread-profile email

`MetricDefinition.lookbackDays` says how many days back a platform still serves a
figure, so how long a day nobody collected can be filled in. `0` means the platform
keeps no past value, so a day nobody read is a gap no later read fills. `3650` is the
catalog's value for a platform that states no limit. The catalog values are:

| Figures | `lookbackDays` |
| --- | --- |
| GitHub `visits`, `clones`, `uniqueVisitors`, `uniqueCloners` | 14 |
| Instagram account figures reported per day | 30 |
| X post `views`, `clicks`, `bookmarks` (non-public figures) | 30 |
| LinkedIn daily flows, and its account-level `uniqueImpressions`, `uniqueVisitors` and `engagementRate*` | 365 |
| GitHub flows from timestamped events, YouTube daily flows | 3650 |
| GitHub `referrers` and `popularPaths` (current 14 day top lists with no per day series), levels, running totals, 30 day windows and other post figures | 0 |

These are the catalog's reading of each platform, changed by a catalog release
when a platform changes.

The account service checks daily each subject's latest day row against the
lookbacks of its figures. When a profile has gone unread for 3 days it emails the
account owner the figures at risk and the date each is lost; one reminder
follows. `Preference.unreadProfileEmail` turns the email off. If absent it is on,
on every plan. Turning it off sends no further warning and recalls nothing sent.
`getUser` returns it typed, under `preferences`, and `updateUserPreferences`
sets it.

## Authorization and what is not here

Reading figures needs View Ledger Entries (Workflow Management / Ledgers), the key the
`analytics:read` scope grants. Reading a schedule or a share lists addresses outside
the organization, so `listReportSchedules` and `getReportSchedule` need Manage
report schedules and `listSnapshotShares` needs Share analytics snapshots. Sending figures outside the organization needs a
key of its own, in the Organization Management keychain and so outside that
scope: Manage report schedules (create, update and delete a schedule) and Share
analytics snapshots (create and revoke a share), both under Workflow Management /
Schedules. A role holds them as the permissions sheet seeds them: Team Admin,
Workspace Admin, Org Admin and Provider Admin, not a plain User. Opening a
shared snapshot and unsubscribing carry no session and no key. The routes carry no `x-mcp`: a report goes through the app and
the CLI, and a tool that emails or shares figures would be one an AI app could
trigger without the person.
