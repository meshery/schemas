# Schedule contract

`schemas/constructs/v1beta3/schedule` is an organization schedule: one action
that a worker (the posting client's desktop app, or a
[hosted runner](hosted-runner-contract.md)) runs when it is due, once or on a
recurrence. This page is the contract a server, a worker and a hosted MCP
client hold in common. The organization-wide pause and stop are in
[schedule-pause-contract.md](schedule-pause-contract.md); claims are in
[claim-contract.md](claim-contract.md).

## The action and its parameters

`action` is one of the schedulable commands, the enum `ScheduleAction`:
`post`, `invite`, `connect`, `accept`, `withdraw`, `reconcile`, `follow`,
`comment`, `analytics`, `report`, `watch`, `subscribe`, `messages`. Anything else
(unfollow, find, star, send, a message reply, session checks, sign-in) cannot be
scheduled. A write with another action is refused with `400`.

`params` has a typed layout. A write sends `ScheduleParamsPayload` (closed); a
read returns `ScheduleParams`:

| Key | Type | Meaning |
| --- | --- | --- |
| `rowNumber` | integer >= 1, read-only | The activity number. Server-assigned, never written by a client (below). |
| `profile` | string | The publishing profile the action runs as. Required unless the action is `report`. A comma-separated list or `all` only for the actions in `x-multi-profile`. |
| `platform` | `SchedulePlatform` | The platform to run on. Omitted reads as `all`. Must be one the action lists in `x-platforms`. |
| `driverMode` | `ScheduleDriverMode` | How the app drives the browser. Omitted reads as `default`. |
| `args` | `ScheduleArgs` | The action's own options (below). |
| `heldMaxRetries` | integer | Bookkeeping the worker writes around a granted retry. Other clients leave it out. |

A `params` sent on update replaces the stored params as a whole, except
`rowNumber`, which the server keeps.

The run's Posture and visibility are the schedule's own `posture` and
`visibility`, never a parameter or an argument: one field each, so no
precedence rule is needed. `riskProfile` was renamed to `posture` as a hard
cut-over, and a `params.riskProfile`, `args.riskProfile` or `args.visibility`
is refused with `400`. The posting client maps `posture` to its risk profile
and `visibility` to its feed flag when it runs the schedule.

### Per-action arguments are data

`ScheduleAction` carries four maps keyed by action, in the way `RequestKind`
carries `x-decision-key`:

- `x-args-schema` names the component schema of the action's `args`
  (`ScheduleArgsPost`, `ScheduleArgsInvite`, ...). Each is closed and lists
  the keys the action accepts, their types and the ones it requires (`invite`
  requires `page`, `follow` and `subscribe` require `target`, `watch` requires
  `query`).
- `x-platforms` lists the platforms the action runs on, `all` among them.
- `x-multi-profile` lists the actions whose `profile` may be a list or `all`.
- `x-ad-hoc` marks the ad-hoc engagement schedules (approval, below).

`ScheduleArgs`, the type of `params.args`, is the union of every action's keys
so a payload has one generated type; a server checks `args` against the
action's own schema and refuses a key the action does not accept, a missing
required key and a platform the action does not run on with `400`. The keys
are camelCase like every wire property (`olderThan`); the posting client
maps each to its command's flag (`--older-than`). `headless` true runs the
browser without a window and false with one; omitted lets the app choose.
`connections` is a file name in the app's own data folder, never a path, so
a write cannot point the app at another file on the computer. `dry_run` is
not an argument: a rehearsal is the schedule's `dryRun`.

`validation/schedule_hosted_contract_test.go` keeps the maps and the schemas in
step and runs valid and invalid write examples through the same checks a
server makes.

The schedulable set and each action's arguments mirror the worker's activity
catalog (`ALLOWED_COMMANDS` in the posting client). A command or argument the
worker gains is added here first, then served.

### Proof recording

`recordProof` says whether a run keeps proof: a video of the tab the posting
client drives, from the run's first action to its end. It is one of
`ScheduleRecordProof`'s values:

| Value | The run keeps |
|---|---|
| `never` | no video |
| `on_failure` | the video only when the run fails |
| `always` | the video of every run |

Left out, the client uses the profile's own default; a value on the schedule
wins over that default for the schedule's runs. The actions that drive a
browser to act on a platform accept it: `post`, `invite`, `connect`, `accept`,
`withdraw`, `follow` and `comment`. `reconcile`, `analytics`, `report`, `watch`
and `subscribe` refuse it with `400`, as they refuse any key their schema does
not list. The video stays on the computer that ran the schedule; no operation
here carries or returns it.

A server that validates `args` against the per-action schemas accepts the key
once it takes the release that carries it, and answers `400` for it until then.

### The YouTube subscribe

`subscribe` subscribes one profile to the YouTube channels `args.target` names,
through the YouTube Data API. It runs on `youtube` (or `all`, which reads as
YouTube), as one profile, never a list. `target` is required and names channels
by channel ID (`UC...`) or channel URL (a target of only whitespace is refused
with `400`); a `youtube.com/@handle` URL is resolved to its channel by the
client before it subscribes. `verbose` is its only other argument. It takes no
`headless`, `limit` or `exclude`: a schedule runs it on the API route only, so a
profile whose credential cannot write waits for a run a person starts. The
client's outreach limits (the Posture gate and the person's daily cap) hold each
subscribe at run time; the contract does not repeat them.

A subscribe acts on an audience nobody queued content for, so it is always an
ad-hoc engagement schedule (`x-ad-hoc`) and follows the approval rule below.

### The keyword watch

`watch` searches Bluesky, GitHub and Reddit for `args.query` as one profile and
keeps what each run finds on the computer that runs it, so the next run shows
only what is new. It only reads: it posts, follows and sends nothing, so it is
not an ad-hoc engagement schedule and the approval rule below never holds it.
Its arguments are `query` (required), `subreddit` (without the `r/` prefix),
`sort` (`top` or `latest`), `window` (`hour`, `day`, `week`, `month`, `year` or
`all`), `limit` (the most results each platform reads per run, 1 to 100),
`headless` and `verbose` (and the deprecated `redditConsent`). `sort` and `window` are strings from
closed lists, `ScheduleWatchSort` and `ScheduleWatchWindow`: the posting
client's Reddit and GitHub searches refuse any other value, so a write with one
is refused with `400` instead of failing on every run. The posting client reads
1 to 100 results per platform, and 25 when `limit` is left out, so a `limit` of
0 or above 100 is refused.

`subreddit` and `window` go with `platform` `reddit`, and `window` with `sort`
`top`; a write that breaks either rule is refused with `400`. The posting
client refuses both filters on a Bluesky or GitHub leg before it searches, so a
watch on those platforms would never run, and one on `all`, or with no
platform, would read only Reddit and fail its other legs on every run;
`platform` `reddit` reads the same results. Reddit reads a time window only
with `sort` `top`, so a watch with any other order would fail on every run.

One permission key decides whether Reddit is read: Read Reddit (Workflow
Management / Platforms), carried by the Platform Read keychain, the OAuth scope
`platforms:read`, and held by every member role as shipped. It makes no
distinction between an AI app and a person, or between an attended and an
unattended run. A write that leaves a `watch` on `platform` `reddit` or `all`
(an omitted `platform` reads as `all`) and creates or arms it needs the
writer's Read Reddit key at write time, and claiming one to run it needs the claimant's key at claim time; either without
the key is refused with `403` and nothing is written or claimed. The writes are
the approval rule's set: a create, or an update that changes `action`, `params`,
`dryRun`, `runAt` or `nextRunAt`, or sets `status` `scheduled` or `pending`,
`paused` false or `enabled` true, so switching an armed watch to `reddit` is
one. A write that only cancels, pauses or disables never needs it. A dry run is
not exempt. A token's scopes narrow the key like any other: a token without
`platforms:read` does not hold it. Nothing else decides. The claimant's key is
checked at every claim, so taking the key from the person whose desktop app
runs the watch stops it at its next run; another member's app still claims it
while that member holds the key. A watch on `bluesky` or `github`, and any
other action, never needs it. The schedule's `posture` sets the pace of the
watch's reads; no action cap counts a read.

`redditConsent` is deprecated. It is still accepted, so a client that sends it
is not refused, and it is ignored: it grants nothing and withholds nothing. It
will be removed in a later API version.

### The waiting-messages count

`messages` counts the Instagram message threads that wait for a reply, as one
profile, and reads the shortest time left to answer one; the worker reads them
through Meta's API with no browser. It runs on `instagram` (and `all`, which
for this action is Instagram alone), and `instagram` is a `SchedulePlatform`
value no other action accepts. It acts as one profile: a list or `all` is
refused with `400`.

Its arguments are `limit` (the most threads one run reads, newest first, 1 to
50; the posting client reads 20 when it is left out) and `verbose`.
`ScheduleArgsMessages` has no key that names a thread or carries text, so a
schedule can neither read a thread's messages nor send a reply: a write with
`thread`, `text`, `target` or `message` is refused with `400`. Replying stays
a command a person runs.

It only reads and sends nothing, so it is not an ad-hoc engagement schedule and
the approval rule below never holds it. It takes no Posture.

Deploy order: this release, then the account service (which validates a write
against these maps, so it refuses `messages` and `instagram` with `400` until
it takes the release), then the worker's activity catalog.

## Placement

`placement` (`account`, the default, or `computer`) says which kind of runner
runs the schedule, and `fallbackWaitMinutes` (default 5) how long past due an
`account` schedule waits before a client computer may claim it. The wait is one
way: a hosted runner never takes a `computer` schedule, and a computer's claim
on an `account` schedule before the wait is refused with `409`, unless the organization's `hostedRuns` switch is off, the owner has no live runner connection, the plan does not grant the feature for the action, or a daily or at-once cap is spent, when a computer claims it at its due time. Both are
settable and kept on update when omitted, with one exception. A stored `account` is resolved again, on an update that changes `action` or `params.platform` and sends no `placement`, to `computer` when the registry does not allow the account for the new action. A stored `computer` is never resolved again, including on a
schedule stored before the hosted runner shipped and one `createScheduleClaim`
stored with no `placement`. The schedule carries no list of
platforms a hosted runner may take: the Blowhorn routes registry decides. A schedule created without `placement` reads `account` (through `createScheduleClaim` it is stored as `computer`, since a computer claims it at creation, and an explicit `account` there answers `409` as in `createClaim`), resolved to `computer` when the registry does not allow the account for the action.
See [hosted-runner-contract.md](hosted-runner-contract.md).

## The row number is the server's

`params.rowNumber` is assigned in the create transaction: one more than the
highest number the organization's schedules have used, soft-deleted ones
included, so concurrent creates never get the same number and a deleted
schedule's number is not handed out again. It is unique among the live
schedules of the organization (a server enforces it with a unique index). A
write that carries `params.rowNumber` is refused with `400`: there is no
client-chosen number and so no duplicate. An update keeps the stored number.

Rows stored before this contract may lack a number or share one. A server
backfills them before it adds the unique index (numbering the unnumbered
after the highest used, and renumbering all but the oldest of a duplicate
set), so every schedule it returns carries its `rowNumber`.

## One-time, recurring and run-now

- One-time: `recurrence` empty (or `once`, `none`) and a `runAt`.
- Run now: a one-time schedule whose `runAt` is now or past. A client
  computer of the organization, or a hosted runner for an `account` schedule,
  picks it up at its next scan, usually within about a minute, unless the organization is paused or stopped, the schedule is
  paused, or a worker-side hold (quiet hours, caps) applies.
- Recurring: `recurrence` `hourly`, `daily`, `weekly`, `monthly` or
  `every:<minutes>`, with `timezone`.
- Run an existing schedule again: `status` `scheduled`, `nextRunAt` now,
  `retryCount` 0.

`targetType` and `targetId` are stored and checked (`content_item` or
`profile`, live in the organization), but the worker does not act on them
yet: a `post` schedule posts every approved, due queue item of its profile and
platform. A `content_item` target is honored once the worker supports it.

## Create and claim in one call

`POST /api/schedules/claims` (`createScheduleClaim`) creates a schedule and
takes its claim in one transaction, for a worker that begins an activity the
moment it is asked and must also record it. The body is
`ScheduleClaimPayload`: `schedule` (the `createSchedule` body), `connectionId`
and the optional `durationMinutes` (the `createClaim` body). The answer is
`ScheduleClaim`: `schedule` (`status` `running`, its live `claim`) and `claim`.

- **Same rules, in one transaction.** The create rules (body validation, the
  approval rule, the Read Reddit key, `SchedulesPerDay`, `Idempotency-Key`)
  and the claim rules (the caller's own live connection, a schedule that is
  enabled, not paused and not cancelled, no organization pause or stop) are
  `createSchedule`'s and `createClaim`'s, unchanged. A refusal at any step
  stores neither the schedule nor the claim, with the status that step
  answers: `400`, `403`, `404`, `409`, `422` or `429`.
- **A new claim answers `201`.** The schedule is new, so no other claimant holds it: there
  is no held-by-another `409` and no `200` replay of an existing claim. A repeated
  `Idempotency-Key` replays the first call's stored response: its `201` when that call
  succeeded, the same refusal when it was refused, and `409` while the first call is still in
  flight. After 24 hours the key is new. That claim is a snapshot: it may since have expired or
  been released, so a worker verifies its current ownership (`getScheduleById` reads the live
  claim) before acting on the replay.
- **Two keys.** The caller needs Create schedule and Take and renew claims.
- **After the call** renewing and releasing the claim are `/api/claims/{claimId}/renew`
  and `/release`, and releasing records the outcome on the schedule as for any
  claim.

## Claim, outcome and the run's detail

Taking a schedule's claim sets `status` `running`. A claim on a schedule that
is disabled, paused (itself or by the organization pause) or `cancelled` is
refused with `409`, so those controls hold even against a worker that never
reads them; this is the one exception to the rule that a claim ignores its
resource's state ([claim-contract.md](claim-contract.md)). Releasing it records the
run on the schedule: `lastRunAt`, `lastError`, `lastOutcome` (the release
`outcome`: `completed`, `failed`, `cancelled`) and `lastOutcomeEventId` (the
release `outcomeEventId`, the event with the run's detail). `lastOutcome`
survives a recurring schedule's return to `scheduled`, so it always says how
the last run went. A worker sends `outcomeEventId` with every release it can.

## Dry run

`dryRun` true makes every run a rehearsal: the worker walks the action without
acting on any platform, records nothing as done, and releases the claim with
the rehearsal's outcome and event. A worker that cannot rehearse an action
never claims a dry-run schedule. A dry-run schedule is never held by the
approval rule.

## Cancel is a state change

`status` `cancelled` on `updateSchedule` cancels a schedule; there is no
delete tool. Moving a schedule into `cancelled` takes the Cancel schedule key
(Workflow Management / Schedules, in the `schedule:write` keychain) besides
Edit schedule. A cancelled schedule loses its `nextRunAt`, is refused by the
claim (`409`), and stays readable. A run already holding the claim finishes,
and its release leaves the schedule `cancelled`. Re-arm it with `status`
`scheduled` and a `nextRunAt`. A client writes only `pending`, `scheduled` and
`cancelled` (`ScheduleWritableStatus`).

## Approval of ad-hoc engagement

An ad-hoc engagement schedule acts on an audience nobody queued content for:
`follow`, `invite`, `connect`, `accept` and `subscribe` always, a `post` with
`args.amplify`, and a `comment` with `args.message` (`x-ad-hoc`). When the
organization's plan has publish approval, a write that arms such a schedule
with `dryRun` false is refused with `403` and nothing is stored, unless the
caller holds Decide Content Item Approvals (Catalog Management / Content
Items). A token's scopes narrow that key like any other, and no OAuth scope
carries it, so a scoped AI app token never holds it. Any write when the plan
has no publish approval, and any dry run, is stored. `createdByClient` is
provenance only and decides nothing here.

The rule applies only to a write that adds or re-arms engagement: a create, or
an update that changes `action`, `params`, `dryRun`, `runAt` or `nextRunAt`, or
sets `status` scheduled or pending, `paused` false or `enabled` true. A write
that only cancels (`status` cancelled), pauses (`paused` true) or disables
(`enabled` false) is never refused for approval; it is gated only by its own
keys (Cancel schedule for a cancel).

This is the interim rule, and it adds no key: the key that decides content item
approvals also arms live engagement. The intended rule holds the row for a
person's decision through a `schedule_approval` request kind, as content items
do; that kind needs its own deciding key in the permissions sheet, which does
not exist yet.

## The daily limit

The most schedules an organization may create in one UTC day is the plan
entitlement `SchedulesPerDay` ("Schedules created per day", a cap; see
[feature-entitlement-contract.md](feature-entitlement-contract.md)), never a
permission key. A create counts every schedule the organization created since
UTC midnight, deleted ones included, whoever made it. At the plan's quantity
the create answers `429` with `Retry-After`, for any caller, an Organization
Admin included, and no key lifts it. An organization whose plan does not list
`SchedulesPerDay` gets the plan-miss refusal instead.

## Hosted MCP tools

| Tool | Scope | Hints |
| --- | --- | --- |
| `listSchedules`, `getScheduleById` | `schedule:read` | read-only |
| `createSchedule` | `schedule:write` | idempotent through `Idempotency-Key` |
| `updateSchedule` | `schedule:write` | destructive (it cancels) |

`updateSchedule` accepts `If-Match` for HTTP clients; a tool cannot send
headers other than `X-Current-Orgid` and `Idempotency-Key`, so it sends
`expectedUpdatedAt` (the `updatedAt` of its latest read) instead, and a stale
value answers `412`. A create past the plan's `SchedulesPerDay` quantity
answers `429`.

## Fields Cloud stores

`posture` and `visibility` are part of the contract and stored by the server
as columns, like `dryRun`, `createdByClient`, `lastOutcome` and
`lastOutcomeEventId`. A server that does not store one yet refuses it on a
write with `400` rather than dropping it; the tool descriptions say so, so an
AI app can retry without it.

Server-managed fields (`createdByClient`, `lastOutcome`, `lastOutcomeEventId`,
`params.rowNumber` and the others the payload description lists) are kept off
writes by their absence from `SchedulePayload`, not by `readOnly`
([schema-authoring-reference.md](schema-authoring-reference.md)); a server
still refuses them itself.
