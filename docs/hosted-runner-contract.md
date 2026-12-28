# Hosted runner contract

A hosted runner is a process of the account, not a client computer, that takes
a due schedule and runs it. This contract is additive and generic: it names no
platform and no product. It has six parts, each stored or served by the account
server and read by the runner and the client.

## Placement on a schedule

`Schedule.placement` (`SchedulePlacement`, `v1beta3/schedule`) has two values:

| Value | Meaning |
| --- | --- |
| `computer` (default) | A client computer runs the schedule first. |
| `hosted` | A hosted runner runs the schedule first. |

`Schedule.fallbackWaitMinutes` (default `5`, 0 to 1440) is how long past its due
time an unclaimed `hosted` schedule waits before a client computer may claim it.
The wait is one way: a hosted runner takes only `hosted` schedules, so a routine
nobody moves behaves as it did, and a stopped hosted runner never strands a
moved one. The claim enforces it: a computer's claim on a `hosted` schedule
before the wait answers `409` (`createClaim`, `createScheduleClaim`), except
that the wait applies only while a hosted runner could take the schedule: with
the organization's `hostedRuns` switch off, no live runner connection of the
owner, a plan that does not grant the feature for the action, or a spent daily
or at-once cap, a computer claims it at its due time. A
hosted runner's claim is taken only inside `takeRunnerRuns`, with no member
session; `createClaim` never takes one for a `runner` connection.

The contract carries **no list of platforms** a hosted runner may take. The
Blowhorn routes registry is the one source of which actions and platforms may
run hosted, and the runner and the client enforce it. The server holds no copy
of it: the client never sets `hosted` on an action the registry does not allow,
and the runner drops a taken run its registry refuses without releasing it: the
lease expires, a take skips the schedule until then, and a computer covers it
once the lease has ended.

## The runner connection

A hosted runner acts through a connection of the reserved kind `runner`
(`CoreKind`, `RunnerConnection` in `v1beta3/runner`): one per member and
organization. Only two operations touch it:

| Operation | Effect | Repeat |
| --- | --- | --- |
| `createRunnerConnection` (`POST /api/runner-connections`) | The member consents; no body, the server assigns every field | `201` first, then `200` with the same connection |
| `deleteRunnerConnection` (`DELETE /api/runner-connections/{connectionId}`) | The member withdraws consent; the claim is released and schedules run on a computer | `204` every time for the caller's own connection, deleted or not; `404` for an unknown ID or another member's, the same for both |

`registerConnection`, `updateConnection` and `deleteConnection` refuse the kind
with `409`, so generic registration never makes or removes one.
Creating a connection needs the plan to grant `HostedSending` or
`HostedReadings` (else `403` with `planRequirement`) and answers `409` when the
organization turned hosted runs off; a repeat call answers `200` with the
existing connection whatever the plan or switch has become since.

## Taking runs and the run token

`takeRunnerRuns` (`POST /api/runner-runs/take`, `x-internal: ["cloud"]`) is
called by the runner over an internal port the ingress does not route,
authenticated by the deployment secret (`runnerSecret`), with no member session.
It takes up to `limit` due `hosted` schedules and returns, for each, the schedule, the
claim, the lease end, a run token and the token's claims.

A schedule is taken only when its placement is `hosted`, it is due and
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

## Run records

`run_record.source` documents the value `hosted` (a hosted runner started the
run) and `run_record.host` and the activity result's delivery `computer`
carry the hosted runner's name when it ran, not a computer's host name.

## The organization preference

`preferences.hostedRuns.enabled` (`HostedRunsPreference`, `v1beta2/organization`)
turns hosted runs off for the whole organization when `false`. Unset reads as
`true`. Only organization admins may change it, through `updateOrg` or
`patchOrgPreferences`. Turning it off returns hosted schedules to computers at
once; the plan still decides whether hosted runs are available at all.

## Features

Four `FeatureName` values, read the way
[feature-entitlement-contract.md](feature-entitlement-contract.md) says:

| Feature | Kind | Meaning |
| --- | --- | --- |
| `HostedSending` | Capability | A hosted runner may run schedules that send. |
| `HostedSendsPerDay` | Cap | Most hosted sending runs per organization per UTC day, in the pattern of `SchedulesPerDay`. Hosted readings are never counted. |
| `HostedRunsAtOnce` | Cap | Most hosted runs of any kind in progress at once per organization. |
| `HostedReadings` | Capability | A hosted runner may collect analytics readings. Independent of `HostedSending`. |

Where a plan grants each is plan data seeded in Layer5 Cloud, never schema.
The seeded plan data grants `HostedSending` and `HostedReadings` to Team and
Agency only, never Solo or Free (Enterprise controls are an add-on on Team and
Agency), with `HostedSendsPerDay` and `HostedRunsAtOnce` carrying the
`999999999999` sentinel until amounts are decided. Moving either capability to
another plan is a change to that data alone. An unlisted cap reads as `0`, as
for every cap.

## Consumers

meshery-cloud serves the operations and the claim rule; blowhorn's runner calls
`takeRunnerRuns` and the client enforces the routes registry.
