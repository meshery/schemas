# Organization schedule pause contract

The organization-wide schedule pause (`preferences.schedulePause`, schema
`SchedulePause` in `v1beta2/organization`) stops every schedule of an
organization from being claimed. It can be set or lifted two ways:

| Operation | Writes | Gate |
| --- | --- | --- |
| `updateOrgSchedulePause` (`PUT /api/identity/orgs/{orgId}/schedule-pause`) | `schedulePause` and nothing else | The key Pause schedules (Workflow Management / Schedules), in the Control Edit keychain (scope `controls:write`), seeded to the organization admin role |
| `patchOrgPreferences` | One or more organization preferences, including branding and links | Authorization is the same as `updateOrg` for every member; changing `schedulePause` also requires organization admin (403, nothing written) |
| `updateOrg` | The organization and its preferences, including branding and links | Changing `schedulePause` requires organization admin (403 otherwise); its description states no other gate |

## Why a second operation

An OAuth scope is a keychain, and a keychain narrows keys, not role checks.
`patchOrgPreferences` and `updateOrg` can also write the organization's sign-in
branding and links, and their change to `schedulePause` is role-gated, so a
scope that carries either reaches more than the pause. `updateOrgSchedulePause`
writes the pause alone and is gated by its own key, so a scope can carry it.
That scope is `controls:write` (keychain Control Edit), which carries Pause
schedules and Stop schedules and nothing else (`build/oauth-scopes.json`): a
token that may create or edit one schedule (`schedule:write`) cannot halt every
schedule of the organization, and a token that may halt them cannot edit one.
The operation may carry `x-mcp` under `controls:write`; it gets it when the
hosted server exposes the pause, together with the optional `X-Current-Orgid`
header Rule 48 requires (and the matching change to
`TestOrganizationSelectorIsDeclared`, which today pins that it does not take
the header). `patchOrgPreferences` and `updateOrg` are never annotated
(`mcpNeverAnnotated` in `validation/mcp_operation_contract_test.go`).

## Contract

- The body is the existing closed `SchedulePausePayload` (`paused` required,
  `reason` optional). An echoed `pausedAt` or `pausedBy` is refused with `400`.
  The response is the existing `SchedulePause`. Neither schema is redefined.
- `paused: true` pauses every schedule and the server records `pausedAt` and
  `pausedBy`. `paused: false` lifts the pause and clears `reason`, `pausedAt`
  and `pausedBy`, the same as lifting it through the preferences.
- The call is idempotent: sending the state the organization is in succeeds and
  returns it.
- The key Pause schedules is seeded to the organization admin role. It is in
  the `controls:write` keychain (Control Edit), so a token with that scope can
  use it when its user holds the key. Until this release it sat in the
  `schedule:write` keychain; no route checked it then, so no grant loses a
  working call by the move.
- Stop schedules (Workflow Management / Schedules, organization admin, in the
  same keychain) is the key for the organization-wide stop (`scheduleStop`,
  `v1beta3/schedule_stop`) once a narrow operation serves it, as this one
  serves the pause.
- It is not a `/pause` route: pause state stays data, and the path is the
  sub-resource `schedule-pause`.
- `x-internal: ["cloud"]`.

Consumers: Cloud serves the route, checks the key in the organization named by
`orgId`, and keeps the organization admin gate on `updateOrg` and
`patchOrgPreferences` unchanged.
