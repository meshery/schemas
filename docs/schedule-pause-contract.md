# Organization schedule pause and stop contract

The organization-wide schedule pause (`preferences.schedulePause`, schema
`SchedulePause` in `v1beta2/organization`) stops every schedule of an
organization from being claimed; work in progress finishes. The
organization-wide stop (`scheduleStop`, schema `ScheduleStop` in
`v1beta3/schedule_stop`) also ends work in progress at its next safe point.

| Operation | Reads or writes | Gate |
| --- | --- | --- |
| `getOrgSchedulePause` (`GET /api/identity/orgs/{orgId}/schedule-pause`) | The pause | View Schedules (Schedule View keychain, scope `schedule:read`) |
| `updateOrgSchedulePause` (`PUT .../schedule-pause`) | `schedulePause` and nothing else | Pause schedules (Workflow Management / Schedules), in the Control Edit keychain (scope `controls:write`), seeded to the organization admin role |
| `getOrgScheduleStop` (`GET /api/identity/orgs/{orgId}/schedule-stop`) | The stop | View Schedules (scope `schedule:read`) |
| `updateOrgScheduleStop` (`PUT .../schedule-stop`) | `scheduleStop`, and the pause it raises or lifts | Stop schedules (Workflow Management / Schedules), in the Control Edit keychain (scope `controls:write`), seeded to the organization admin role |
| `patchOrgPreferences` | One or more organization preferences, including branding and links | Authorization is the same as `updateOrg` for every member; changing `schedulePause` also requires organization admin (403, nothing written) |
| `updateOrg` | The organization and its preferences, including branding and links | Changing `schedulePause` requires organization admin (403 otherwise); its description states no other gate |

All four narrow operations carry `x-mcp`. `patchOrgPreferences` and
`updateOrg` never do.

## Why narrow operations

An OAuth scope is a keychain, and a keychain narrows keys, not role checks.
`patchOrgPreferences` and `updateOrg` can also write the organization's sign-in
branding and links, and their change to `schedulePause` is role-gated, so a
scope that carries either reaches more than the pause. The narrow operations
write one control each and are gated by their own key, so a scope can carry
them. That scope is `controls:write` (keychain Control Edit), which carries
Pause schedules and Stop schedules and nothing else (`build/oauth-scopes.json`):
a token that may create or edit one schedule (`schedule:write`) cannot halt
every schedule of the organization, and a token that may halt them cannot edit
one. Reading either control takes only View Schedules (`schedule:read`), so an
AI app can explain why nothing runs.

## Organization selection

Each operation takes its organization in the path (`orgId`) and the optional
`X-Current-Orgid` header. When both are sent they must name the same
organization, else `400` and nothing is written (the organization selector in
[mcp-operation-contract.md](mcp-operation-contract.md#the-organization-selector)).
The caller must be a live member of the path organization, else `404`. The
path always names the organization, so none of them answers `409`.

## Pause

- The body is the existing closed `SchedulePausePayload` (`paused` required,
  `reason` optional). An echoed `pausedAt` or `pausedBy` is refused with `400`.
  The response is the existing `SchedulePause`. Neither schema is redefined.
- `paused: true` pauses every schedule and the server records `pausedAt` and
  `pausedBy`. `paused: false` lifts the pause and clears `reason`, `pausedAt`
  and `pausedBy`, the same as lifting it through the preferences.
- The call is idempotent: sending the state the organization is in succeeds and
  returns it.
- Pause schedules sits in `controls:write` only. Until the scopes release it sat
  in `schedule:write`; no route checked it then, so no grant lost a working call.
- It is not a `/pause` route: pause state stays data, and the path is the
  sub-resource `schedule-pause`.

## Stop

- The body is `ScheduleStopUpdatePayload` (closed: `stopped` required, `reason`
  optional). `raisedPause`, `stoppedAt` and `stoppedBy` are the server's and
  refused with `400`. The response is `ScheduleStop`.
- `stopped: true` records the stop and, in the same transaction, raises the
  organization pause when it is not already raised, recording `raisedPause`
  true (false when a pause already held). Workers end their scheduled work at
  the next safe point and start none.
- `stopped: false` lifts the stop and clears its fields. When `raisedPause` was
  true and the pause still has the `pausedAt` the stop gave it, the pause is
  lifted too; a pause that predates the stop or was re-set while it stood
  stays.
- The call is idempotent. The Stop schedules key covers the pause the stop
  raises or lifts.
- `ScheduleStopPayload` (with a client-set `raisedPause`) is the shape the
  worker used to send under `scheduleStop` in a preferences patch, which no
  server accepts; it stays for clients that still build it.
- The tool is `destructive`: work a stop interrupts is not finished later.

Consumers: Cloud serves the four routes, checks each key in the organization
named by `orgId`, stores the stop with the organization's preferences, and
keeps the organization admin gate on `updateOrg` and `patchOrgPreferences`
unchanged. Workers read the stop through `getOrgScheduleStop`. `x-internal:
["cloud"]` on all four.
