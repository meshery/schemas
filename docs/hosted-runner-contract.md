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
time an unclaimed schedule waits before the other kind of runner may claim it.
The claim enforces both: the preferred kind takes the schedule at its due time,
the other kind only after the wait. A stopped runner of one kind never strands
the schedule.

The contract carries **no list of platforms** a hosted runner may take. The
Blowhorn routes registry is the one source of which actions and platforms may
run hosted, and the runner and the client enforce it. A `hosted` placement on
an action the registry does not allow runs on a computer.

## The runner connection

A hosted runner acts through a connection of the reserved kind `runner`
(`CoreKind`, `RunnerConnection` in `v1beta3/runner`): one per member and
organization. Only two operations touch it:

| Operation | Effect | Repeat |
| --- | --- | --- |
| `createRunnerConnection` (`POST /api/runner-connections`) | The member consents; no body, the server assigns every field | `201` first, then `200` with the same connection |
| `deleteRunnerConnection` (`DELETE /api/runner-connections/{connectionId}`) | The member withdraws consent; the claim is released and schedules run on a computer | `204` every time, including for an unknown ID or another member's connection |

`registerConnection`, `updateConnection` and `deleteConnection` refuse the kind
with `409`, so generic registration never makes or removes one.
`createRunnerConnection` needs the plan to grant `HostedSending` or
`HostedReadings` (else `403` with `planRequirement`) and answers `409` when the
organization turned hosted runs off.

## Taking runs and the run token

`takeRunnerRuns` (`POST /api/runner-runs/take`, `x-internal: ["cloud"]`) is
called by the runner over an internal port the ingress does not route,
authenticated by the deployment secret (`runnerSecret`), with no member session.
It takes up to `limit` due schedules and returns, for each, the schedule, the
claim, the lease end, a run token and the token's claims.

A schedule is taken only when its placement or fallback allows it, its owner has
a live runner connection, the organization has not turned hosted runs off, the
plan grants the feature for the action, the caps hold, it is enabled, not paused
or stopped, and the routes registry allows the action and platform hosted.
Otherwise it is left for a computer.

**Taking is safe to repeat.** While a lease taken by `holder` holds, taking
again with the same `holder` returns the same runs with the same claim and the
same token scope, never a second run or claim. A different `holder` is never
given a schedule whose lease holds.

`RunnerRunTokenClaims` is everything a token asserts: `memberId`,
`organizationId`, `scheduleId`, `runnerConnectionId`, `issuedAt`, `expiresAt`
and `lifetimeSeconds`. The lifetime is at most 1800 seconds (30 minutes) and
never beyond the claim's own `expiresAt`. The server checks the claims on every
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
The seed for the account-run plan answer `team_agency` grants `HostedSending`
and `HostedReadings` to Team and Agency only, never Solo or Free (Enterprise
controls are an add-on on Team and Agency), each with `HostedSendsPerDay` and
`HostedRunsAtOnce` unset. Moving either capability to another plan is a change
to that data alone. An unlisted `HostedSendsPerDay` on a plan that grants
`HostedSending` means no daily amount is set and no daily limit applies; this
is the one cap whose absence is not zero.

## Consumers

meshery-cloud serves the operations and the claim rule; blowhorn's runner calls
`takeRunnerRuns` and the client enforces the routes registry.
