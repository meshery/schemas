# Hosted runner contract

A hosted runner is a process of the account, not a client computer, that takes
a due schedule and runs it. This contract is additive and generic: it names no
platform and no product. It has six parts, each stored or served by the account
server and read by the runner and the client.

## Placement on a schedule

`Schedule.placement` (`SchedulePlacement`, `v1beta3/schedule`) has two values:

| Value | Meaning |
| --- | --- |
| `account` (default) | A hosted runner runs the schedule first. |
| `computer` | A client computer the person chose runs the schedule first. |

A schedule created without `placement` reads `account`, which the account
server resolves to `computer` when the Blowhorn routes registry does not allow
the account for the action. A stored `account` is resolved again, on an update that changes `action` or `params.platform` and sends no `placement`, to `computer` when the registry does not allow the account for the new action. A stored `computer` is never resolved again, including on a schedule stored before the
hosted runner shipped and one `createScheduleClaim` stored with no `placement`.
An explicit placement is kept as set at creation. A schedule stored before the hosted runner
shipped reads `computer`.

`Schedule.fallbackWaitMinutes` (default `5`, 0 to 1440) is how long past its due
time an unclaimed `account` schedule waits before a client computer may claim it.
The wait is one way: a hosted runner takes only `account` schedules, so a stopped
hosted runner never strands an account one. The claim enforces it: a computer's claim on an `account` schedule
before the wait answers `409` (`createClaim`, `createScheduleClaim`), except
that the wait applies only while a hosted runner could take the schedule: with
the organization's `hostedRuns` switch off, no live runner connection of the
owner, a plan that does not grant the feature for the action, or a spent daily
or at-once cap, a computer claims it at its due time. A
hosted runner's claim is taken only inside `takeRunnerRuns`, with no member
session; `createClaim` never takes one for a `runner` connection, and
`renewClaim` refuses to extend one with `409`. A computer's claim keeps the
1440-minute cap.

The contract carries **no list of platforms** a hosted runner may take. The
Blowhorn routes registry is the one source of which actions and platforms may
run hosted. The account server reads it only to resolve a default placement (at
creation, and on an update as above) and holds no list in the schema; the runner
and the client enforce it.
An explicit `account` is kept as set at creation, the client never sets it on an action the
registry does not allow, and the runner, as the guard for a registry that
differs, drops a taken run its registry refuses without releasing it: the
lease expires, a take skips the schedule until then, and once the lease has
ended only a computer takes it: a hosted take never takes again a run whose
hosted lease ended unreleased. A take that ended without a recorded send
attempt, that is with no `pending-send` entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection), is not counted toward `HostedSendsPerDay`.

## The runner connection

A hosted runner acts through a connection of the reserved kind `runner`
(`CoreKind`, `RunnerConnection` in `v1beta3/runner`): one per member and
organization. A client touches it only through two operations; the server also
makes it itself (below):

| Operation | Effect | Repeat |
| --- | --- | --- |
| `createRunnerConnection` (`POST /api/runner-connections`) | The member consents; no body, the server assigns every field | `201` first, then `200` with the same connection |
| `deleteRunnerConnection` (`DELETE /api/runner-connections/{connectionId}`) | The member withdraws consent; the claim ends as `expired`, the schedule keeps its `nextRunAt`, and schedules run on a computer | `204` every time for the caller's own connection, deleted or not; `404` for an unknown ID or another member's, the same for both |

`registerConnection`, `updateConnection`, `deleteConnection`, and the planned
`updateConnectionStatus` and `patchConnectionMetadata` operations (declared in
`v1beta3/connection`, not yet served; meshery/meshery#27712) refuse the kind
with `409`, so generic connection operations never make, modify or remove one.

Deleting the connection refuses its run tokens;
[a refused run token](#a-refused-run-token) says what happens to a run already
taken.

The server also makes the connection, with no operation and no body, when the
member connects a credential for an API method, and, for a credential already
connected, when account runs start for the organization (each time hosted runs
become available to it: the switch turned back on, or the plan starting to
grant a hosted feature). It never makes one for a member who deleted theirs;
only `createRunnerConnection` brings it back. That path applies the
same plan and switch checks and is idempotent: a member who already has one
keeps it, and a member whose plan or organization switch refuses it gets none
while the credential connect still succeeds.
Creating a connection needs the plan to grant `HostedSending` or
`HostedReadings` (else `403` with `planRequirement`) and answers `409` when the
organization turned hosted runs off; a repeat call answers `200` with the
existing connection whatever the plan or switch has become since.

## Taking runs and the run token

`takeRunnerRuns` (`POST /api/runner-runs/take`, `x-internal: ["cloud"]`) is
called by the runner over an internal port the ingress does not route,
authenticated by the deployment secret (`runnerSecret`), with no member session.
It takes up to `limit` due `account` schedules and returns, for each, the schedule, the
claim, the lease end, a run token and the token's claims.

A schedule is taken only when its placement is `account`, it is due and
unclaimed, its owner has a live runner connection and is still a live member
holding the key to run the action (rechecked on every take), the organization has not
turned hosted runs off, the plan grants the feature for the action, the caps
hold, and it is enabled, not paused or stopped. Otherwise it is left for a
computer.

**Taking is safe to repeat.** While a lease taken by `holder` holds, taking
again with the same `holder` returns the same runs with the same claim and the
same token scope, never a second run or claim for a schedule it already holds. Schedules that
have become due since are still taken in the same call, up to `limit`. A different `holder` is never
given a schedule whose lease holds. Taking again never extends the lease or
the token's `expiresAt`: the answer keeps the original `leaseExpiresAt`,
whatever `leaseSeconds` the repeat asks for, so a run cannot be kept past its
first lease by re-taking it.

`RunnerRunTokenClaims` is everything a token asserts: `memberId`,
`organizationId`, `scheduleId`, `runnerConnectionId`, `issuedAt`, `expiresAt`
and `lifetimeSeconds`. The lifetime is at most 1800 seconds (30 minutes) and
never beyond the claim's own `expiresAt`. `expiresAt` is the one that
decides: a checker reads `expiresAt`, and the server always sets
`lifetimeSeconds` to `expiresAt` minus `issuedAt`, never a mismatched pair. The server checks the claims on every
call the token makes; the runner never decides whose data a run may read.

### A refused run token

Turning `hostedRuns` off and deleting a runner connection both refuse the run tokens already issued and end the live hosted claims as `expired`; the schedule keeps its `nextRunAt`. When its run token is refused the runner stops at its
next call. A computer may claim the occurrence at once, with no wait for the
lease end. A send already begun is covered by the
[pending entry](#the-pending-entry).

### The pending entry

The pending entry is a ledger entry (`v1beta3/ledger`) in the ledger
`pending-send`, written and read through the existing ledger operations. Whoever
sends, a hosted runner or a computer, writes it with `claimLedgerEntry`, naming
its own live connection, before every send, and sends only when
`claimLedgerEntry` answers `201` for its key; a `200`, or a `409` because another live connection already holds the key (the taker then reads the entry with `getLedgerEntry`, since the `409` carries no entry, and treats it as below; a `pending-send` claim is never moved, so that `409` lasts as long as the entry), means an entry another run wrote, pending or finished, so it sends nothing. Its `entryKey` identifies the send, so every taker derives the same
one: the schedule, the due time the attempt was taken at, the profile, platform and target, and, when the send is one queue item among several in the occurrence, that item's immutable ID, so two items sent to the same target never share a key and a repeat of the same attempt (a taker's own retry after a lost `201`, or a computer covering it after a lease expiry) derives the same key. Its `value` records those and the time written; the writer is the entry's `claimedByConnectionId`, which the server checks is the caller's own connection.

Each attempt keys on the due time it was taken at (the schedule's `nextRunAt` when claimed, which a lease expiry does not move, so a computer covering the same attempt derives the same key). When the platform refused every send of the run and none is unconfirmed or confirmed sent, the writer records that outcome on each entry and releases `failed`, and a retry with retries left, due again at its new `nextRunAt`, sends under its own new key; when any send of the run was confirmed sent, has a lost answer or finds a pending entry, the whole run releases `completed`, whatever else was refused, with `outcomeEventId` naming its run event that reports `send not confirmed` where one is unconfirmed, so nothing retries and the refused or unconfirmed sends wait for the next occurrence.

Any taker, a hosted runner included, reads the entry before sending, and the `201` rule above decides who sends when two takers race. The entry is pending until the run that wrote it records the outcome on it with `updateLedgerEntry`, sending its own `connectionId` (the daily count reads `claimedByConnectionId`); a run that finds a pending entry sends nothing and reports `send not confirmed`, since a pending entry alone proves neither that the send happened nor that it did not (a `200` can be the taker's own retry after a lost `201`), and one that finds a finished entry sends nothing.

Only the connection that wrote a `pending-send` entry may update it:
`updateLedgerEntry` takes an optional `connectionId`, required for this ledger,
and answers `409` unless it equals the entry's `claimedByConnectionId`. A claim on a `pending-send` entry is never moved: it outlives its holder's deletion, and `claimLedgerEntry` answers `409` for that key for as long as the entry exists, whoever asks. No one
may delete it while its attempt is open, that is until the schedule's
`nextRunAt` is past the due time the entry's key records (or the schedule has ended and has no `nextRunAt`), nor before the UTC day
it was written ends, so the daily count keeps it; `deleteLedgerEntry` answers
`409` otherwise. A member therefore cannot reopen a
send already begun or remove the evidence the daily count reads.

## Run records

`run_record.source` documents the value `hosted` (a hosted runner started the
run) and `run_record.host` and the activity result's delivery `computer`
carry the hosted runner's name when it ran, not a computer's host name.
`listRuns`, `getRunSummary` and `listRunKinds` include hosted runs.

## The organization preference

`preferences.hostedRuns.enabled` (`HostedRunsPreference`, `v1beta2/organization`)
turns hosted runs off for the whole organization when `false`. Unset reads as
`true`. Only organization admins may change it, through `updateOrg` or
`patchOrgPreferences`. Turning it off returns hosted schedules to computers at
once, ends live hosted claims and refuses their run tokens at once (see
[a refused run token](#a-refused-run-token)); the plan still decides whether
hosted runs are available at all.

## Features

Four `FeatureName` values, read the way
[feature-entitlement-contract.md](feature-entitlement-contract.md) says:

| Feature | Kind | Meaning |
| --- | --- | --- |
| `HostedSending` | Capability | A hosted runner may run schedules that send. |
| `HostedSendsPerDay` | Cap | Most hosted sending runs per organization per UTC day, in the pattern of `SchedulesPerDay`. Hosted readings are never counted, nor is a take that ended without a recorded send attempt (no [pending entry](#the-pending-entry) written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)). |
| `HostedRunsAtOnce` | Cap | Most hosted runs of any kind in progress at once per organization. |
| `HostedReadings` | Capability | A hosted runner may collect analytics readings. Independent of `HostedSending`. |

Where a plan grants each is plan data seeded in Layer5 Cloud, never schema.
The seeded plan data grants `HostedSending` and `HostedReadings` on every plan,
Free and Solo included, each plan with its own `HostedSendsPerDay` and
`HostedRunsAtOnce` row carrying the `999999999999` sentinel until amounts are
decided (the daily amount is unset). Moving either capability to
another plan is a change to that data alone. An unlisted cap reads as `0`, as
for every cap.

## Consumers

meshery-cloud serves the operations and the claim rule; blowhorn's runner calls
`takeRunnerRuns` and the client enforces the routes registry.
