# Organization schedule pause contract

The organization-wide schedule pause (`preferences.schedulePause`, schema
`SchedulePause` in `v1beta2/organization`) stops every schedule of an
organization from being claimed. It can be set or lifted two ways:

| Operation | Writes | Gate |
| --- | --- | --- |
| `updateOrgSchedulePause` (`PUT /api/identity/orgs/{orgId}/schedule-pause`) | `schedulePause` and nothing else | The key Pause schedules (Workflow Management / Schedules), in the Schedule Edit keychain, seeded to the organization admin role |
| `patchOrgPreferences` | One or more organization preferences, including branding and links | Authorization is the same as `updateOrg` for every member; changing `schedulePause` also requires organization admin (403, nothing written) |
| `updateOrg` | The organization and its preferences, including branding and links | Changing `schedulePause` requires organization admin (403 otherwise); its description states no other gate |

## Why a second operation

An OAuth scope is a keychain, and a keychain narrows keys, not role checks.
`patchOrgPreferences` and `updateOrg` can also write the organization's sign-in
branding and links, and their change to `schedulePause` is role-gated, so a
scope that carries either reaches more than the pause. `updateOrgSchedulePause`
writes the pause alone and is gated by its own key, so the `schedule:write`
scope can carry it. That scope also carries Create schedule and Edit schedule
(`build/oauth-scopes.json`), so it is not a pause-only credential. The operation
stays without `x-mcp` until the hosted server exposes the pause;
`patchOrgPreferences` is never annotated.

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
  the `schedule:write` keychain, so a token with that scope can use it when its
  user holds the key.
- It is not a `/pause` route: pause state stays data, and the path is the
  sub-resource `schedule-pause`.
- `x-internal: ["cloud"]`.

Consumers: Cloud serves the route, checks the key in the organization named by
`orgId`, and keeps the organization admin gate on `updateOrg` and
`patchOrgPreferences` unchanged.

## Per-connection pause

One desktop connection (one computer in a fleet listing) carries its own
pause, `ConnectionSchedulePause` in `v1beta3/connection`, beside the
organization-wide pause above. It is the computer's administrative duty
state: off duty means no schedule is claimed by that connection.

| Operation | Writes | Gate |
| --- | --- | --- |
| `updateConnectionSchedulePause` (`PUT /api/integrations/connections/{connectionId}/schedule-pause`) | The connection's `schedulePause` and nothing else | The key Pause schedules, in the session organization |
| `getDesktopConnectionsOfOrganization` | Nothing; each summary carries `schedulePause` | Live membership of the session organization, as for the rest of the summary |

Contract:

- Identity: the pause attaches to the connection, named by the summary
  `id`. `computerId` stays owner-and-admin metadata and is never the
  member-visible identity. Two installs on one computer are two
  connections with two pauses.
- The body is the closed `ConnectionSchedulePausePayload` (`paused`
  required, `reason` optional). An echoed `pausedAt` or `pausedBy` is
  refused with `400`. The response is `ConnectionSchedulePause`.
- Authorization: reading the pause rides the summary's membership gate.
  Setting it requires Pause schedules, the key that already pauses the
  whole organization, so no credential gains power it did not have.
  The `404` cases take precedence: an unknown connection, a
  connection that is not a live `desktop` connection of the session
  organization, and a non-member caller all receive the same `404`,
  whether or not they hold the key. `403` is only for a live member
  targeting a live `desktop` connection of the session organization
  who lacks the key.
- Inheritance: a schedule is claimable by a connection only when the
  schedule is enabled and not paused, the organization is not paused,
  and the connection is not paused. The three scopes are independent:
  lifting one never lifts another, and a computer held by the fleet
  pause shows the inherited state without its own pause changing.
- Audit: `paused: true` records `pausedAt` and `pausedBy`; re-setting
  keeps them; `paused: false` clears `reason`, `pausedAt` and
  `pausedBy`, matching the organization pause. `pausedBy` carries the
  actor's identity as the summary's `owner` does; rendering a person
  (avatar, name) instead of the raw identity is the client's job.
- Concurrency: the call is idempotent, so two clients setting the same
  state both succeed; the audit fields name the transition that first
  set the pause, not the last replay.
- Offline behavior: the pause is administrative state, separate from
  `status`, `lastSeenAt`, heartbeat, reconnect and claim expiry. A
  disconnected connection keeps its pause; a heartbeat or
  re-registration never sets or lifts it. Deregistration deletes the
  connection and its pause with it; a later registration is a new
  connection and starts not paused.
- It is not a `/pause` route: pause state stays data, and the path is
  the sub-resource `schedule-pause`. `x-internal: ["cloud"]`, and no
  `x-mcp`, mirroring `updateOrgSchedulePause`.

Consumers: Cloud serves the route, checks the key in the session
organization, returns `schedulePause` in connection summaries, and
refuses schedule claims by a paused connection. Desktop clients read
duty from the summary and write it through the operation, with no
client-owned schema for the construct.
