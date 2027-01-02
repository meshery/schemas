# Chrome profile mapping contract

A desktop app profile is served by one or more Chrome profiles on a computer.
The [platform session contract](platform-session-contract.md) already reports
which social accounts are signed in where, naming the Chrome profile on each
session. That is not enough on its own: a mapping with no session yet, a default
mapping (no platforms) and a renamed profile are lost; "cleared" and "never
reported" read the same; and the host row names no owner. This contract adds the
mappings themselves, so Cloud can track every Chrome profile the user mapped, to
every app profile, to every user account, to every computer that account has
registered.

Everything here is in `schemas/constructs/v1beta3/connection/api.yml`.

## The pieces

| Piece | Operation | Who calls it |
| --- | --- | --- |
| The report | `PUT /api/integrations/connections/desktop/{installationId}/chrome-profile-mappings` (`reportDesktopChromeProfileMappings`) | the desktop app, with its own API token |
| The answer | `GET /api/integrations/chrome-profile-mappings` (`getChromeProfileMappings`, `x-mcp`, scope `connections:read`) | an agent, through the hosted MCP server |

No new store: the report is kept in the `desktop` connection's metadata, in the
two server-written fields `chromeProfileMappings` and
`chromeProfileMappingsReportedAt`, as `platformSessions` is. A `desktop`
registration and `updateConnection` both ignore a value for either (the server
carries them forward from the stored row), and `patchConnectionMetadata` (not
yet served; meshery/meshery#27712) refuses either with `409`, so a reconnect or
an edit never wipes a report; only the report writes them.

## The scope rule: registered and enabled only

A mapping record exists only for a Chrome profile the user registered and
enabled through the desktop app's mapping step (for example `chrome map`). A
Chrome profile the app discovered but the user never registered is never sent or
stored. Disabling or unmapping a profile drops it from the next full-replace
report. There is no "discovered", "unregistered", "enabled" or "disabled" state
in the shape: presence in the report means registered and enabled. The shapes
have `additionalProperties: false`, so a client cannot smuggle such a state in.

## What a mapping carries

`ChromeProfileMapping` is the unit, and the only one the desktop writes:

| Field | Meaning |
| --- | --- |
| `appProfile.id` | the id of the desktop app profile, stable across renames and the same on every install of the user; when the app profile is a Cloud profile (the v1beta3 `profile` construct) it is that profile's id |
| `appProfile.name` | the name it has now; a rename changes only this |
| `chromeProfile.directory` | Chrome's profile folder name, for example `Default` or `Profile 3` |
| `chromeProfile.displayName` | the name Chrome shows for the profile |
| `mappedFor.isDefault` | `true` when the mapping serves every platform no other mapping of the same app profile names |
| `mappedFor.platforms` | the platforms it serves; absent or empty on the wire exactly when `isDefault` is `true` (stored and returned absent), at least one otherwise |
| `mappedAt`, `updatedAt` | optional, the install's own clock |

The `isDefault` rule is stated in the schema description and enforced by Cloud
with `400`; the schema does not encode it as `oneOf` or `if/then` because the
Go and TypeScript generators handle those poorly (they emit an opaque union
type for the object instead of a plain struct).

The app profile type is generic (`appProfile`) because it is new. The shipped
`PlatformSession.blowhornProfile` keeps its name: desktop clients send it.

## Never in a mapping

A cookie, a token, a credential, a session directory path, or the Google account
email of a Chrome profile. `appProfile.id`, `appProfile.name` and
`displayName` refuse an `@` so an email cannot ride in them.
`ChromeProfileDirectory` is a bare folder name: it holds no `/`, `\`, `:` or
`@` and no control character (U+0000 to U+001F, and DEL, U+007F), and is not `.` or `..` (an RE2- and
ECMAScript-safe pattern, since the generators and `kin-openapi` do not accept
lookaheads). A directory of only spaces is refused by Cloud's check, as the
pattern would otherwise grow unwieldy. The `@` and `:` rules keep a profile
directory named for a Google account email, and a Windows drive-relative path,
out. `PlatformSessionChromeProfile.directory` keeps its
looser shape for back-compat. `TestChromeProfileMappingShapesCarryNoSecrets`
fails when a property with a secret-looking name is added.

## Identity and duplicates

Within one install a mapping is identified by (`appProfile.id`,
`chromeProfile.directory`). A report with two mappings of the same identity is
refused with `400`; so is a `mappedFor` that breaks the `isDefault` rule, a
directory that is `.`/`..` or holds a separator, and any key the schema does not
name. A `400` problem names the location and the failed rule, never the value. A
report lists at most 64 mappings.

Also refused with `400`: two mappings with the same `appProfile.id` and
different `appProfile.name`, and two with the same `chromeProfile.directory` and
different `displayName`, so a name has one current value.

Overlap is legal and recorded as sent. Two mappings of one app profile may name
the same platform, and more than one may be `isDefault`; Cloud records every
registered mapping and does not choose between them (the desktop's own
selection rule does). Refusing a state the desktop legitimately holds would drop
the whole report. Normalization: `isDefault: true` requires `platforms` absent
or empty and the server stores and returns it absent; `isDefault: false`
requires at least one platform.

## Cleared versus not reported

`ChromeProfileMappingReportState`:

- `reported`: the last report listed at least one mapping;
- `cleared`: the last report was empty (stored as an empty list, `reportedAt` set);
- `not_reported`: the install never reported mappings (`reportedAt` absent).

The state keys on `chromeProfileMappingsReportedAt`, not on the list: it is
`not_reported` exactly when that field is absent, otherwise `cleared` when the
stored list is empty, else `reported`. `reportedAt` is present exactly when the
state is not `not_reported`. An implementation that keys on `len(mappings) == 0`
would report a cleared install as `not_reported`. `DesktopChromeProfileMappings`
shares the enum type and states that a stored report is never `not_reported`.

The PUT answer is only ever `reported` or `cleared`. The read returns all three,
so "the user unmapped everything" is distinguishable from "the app never told
us".

## How sessions link

`PlatformSession.mapping` (`ChromeProfileMappingRef`: `appProfileId`,
`directory`) names the mapping of the same install that holds a sign-in. New
clients send it; `blowhornProfile` and `chromeProfile` stay accepted and
returned for clients that predate it.

- When `mapping` is present, readers use it and ignore `blowhornProfile` and
  `chromeProfile`.
- The server echoes all three exactly as sent and derives none from another.
- A `mapping` that the install's current mappings do not hold is stored as sent
  and reads as "no longer mapped": the two reports are independent, so neither
  must precede the other. The reader computes it, by looking up
  (`appProfileId`, `directory`) in the row of the same install in
  `getChromeProfileMappings`. No server field reports it.

## Tenancy

Multi-tenancy is enforced in Cloud and nowhere else. The gateway and the MCP
tool pass the caller's token and the organization selector (`X-Current-Orgid`,
the tool's `organizationId` argument) through unchanged and filter nothing.
Cloud runs the same membership and permission checks as `getConnections`, keyed
by `View Connections` (Workspace Management), the key behind `connections:read`:

- the organization is the selector's, else the caller's selected one; several
  qualifying organizations with no selector answer `409`;
- a caller who is not a live member gets `404`; a member without the permission
  gets `403`;
- the read returns the caller's own installs and, for the organization's owner
  or an organization admin, every install of the organization (the same wording
  as `DesktopConnectionMetadata` and `getPlatformSessions`); `installationId`,
  `ownerUserId` and `appProfileId` filters only narrow, and another user's
  `ownerUserId` matches nothing for a non-admin. `ownerUserId` is the one
  parameter that names a user, where `getPlatformSessions` takes none; it is
  safe because it only narrows, matches nothing for a caller who may not see
  that user's installs, and `totalCount` is computed after it;
- the read is per organization: a user whose machines are registered in several
  organizations takes one read per organization. `reportDesktopPlatformSessions`
  has the same rule;
- the report is owner-only: another user's install, a non-member, or no such
  connection all answer `404` and store nothing, whatever the caller's role;
- the report route is keyed by `View Connections` like the read: a member
  without it gets `403`, as Cloud does for `reportDesktopPlatformSessions`;
- an MCP-only token is refused with `403` on the report: no tool writes.

Cloud does not key Connections routes today, so the default-deny gate refuses a
scoped token with `403` until it does.

`totalCount` counts only visible rows after scoping and filters. Rows are
ordered by `ownerUserId` (lowercase canonical UUID text), then `hostname`
(byte-wise, absent last), then `installationId`, then `connectionId`, so an
admin's view is grouped by owner and pages are stable. The `mappings` of a row
are sorted by `appProfile.id`, then `chromeProfile.directory`, byte-wise.

The `installs` array and each `mappings` array are always arrays: `[]` when
empty, never `null`. The server caps `pageSize` at 100 and answers with the
capped value.

## Read rules

One row per visible live `desktop` connection (`ChromeProfileMappingInstall`),
including installs with no mappings, so a second computer can see that the first
exists, its host name and what it mapped. Of the connection's metadata only
`hostname`, `os`, `computerId`, `appVersion`, `clientName`, `lastSeenAt`, the
mappings and `chromeProfileMappingsReportedAt` are returned, never a credential, cookie,
token or Google account email. `status` and `lastSeenAt` follow the heartbeat
rule of `recordConnectionHeartbeat`. `appVersion` and `clientName` tell an
install whose build predates the mappings report from one that has not reported
yet.

`appProfileId` returns the visible installs that hold at least one mapping of
that app profile; their `mappings` hold only those mappings and `totalCount`
counts those rows. It answers "where is this app profile mapped" in one query.

## Deploy order

Schemas release, then Cloud (which carries the hosted MCP catalog), then the
desktop. `PlatformSession` is closed, so a Cloud that predates `mapping` answers
`400` to a sessions report that carries it. Desktop fallback: on a `400` for a
sessions report whose problem location names `mapping`, resend the report
without `mapping`.

## Example report

```json
{
  "mappings": [
    {
      "appProfile": { "id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand" },
      "chromeProfile": { "directory": "Profile 3", "displayName": "Brand" },
      "mappedFor": { "isDefault": false, "platforms": ["x", "linkedin"] },
      "mappedAt": "2026-11-21T15:00:00Z"
    },
    {
      "appProfile": { "id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand" },
      "chromeProfile": { "directory": "Default" },
      "mappedFor": { "isDefault": true }
    }
  ]
}
```

## Example answer

```json
{
  "installs": [
    {
      "connectionId": "0b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
      "installationId": "3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
      "ownerUserId": "7a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d",
      "organizationId": "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a",
      "hostname": "MacBook-Air.local",
      "os": "macos",
      "status": "connected",
      "lastSeenAt": "2026-11-21T15:01:10Z",
      "reportState": "reported",
      "reportedAt": "2026-11-21T15:00:02Z",
      "mappings": [
        {
          "appProfile": { "id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand" },
          "chromeProfile": { "directory": "Profile 3", "displayName": "Brand" },
          "mappedFor": { "isDefault": false, "platforms": ["x"] }
        }
      ]
    },
    {
      "connectionId": "1b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
      "installationId": "4f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
      "ownerUserId": "7a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d",
      "organizationId": "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a",
      "status": "disconnected",
      "reportState": "not_reported",
      "mappings": []
    }
  ],
  "totalCount": 2,
  "page": 0,
  "pageSize": 10
}
```

## What each owner does

- **Schemas (this repository)**: the contract, the lint and the tests.
- **Cloud**: validate and store the report (replace in full, owner-scoped,
  organization-scoped, `404` when nothing matches, `400` for duplicates, a
  name conflict, a broken `isDefault` rule, a bad directory or an extra key,
  `403` for an MCP-only token or a member without `View Connections`), carry the two fields forward in a registration and in
  `updateConnection`, key both routes with `View Connections`, serve
  `getChromeProfileMappings` with the visibility and ordering rules, and add the
  tool to the hosted catalog. Cloud tests must show: another user's install
  hidden from a non-admin, `ownerUserId` of another user matching nothing for a
  non-admin, a non-member organization answering `404`, a member without
  permission answering `403`, a `not_reported` row with `"mappings": []`, a
  cleared row, an empty page with `"installs": []`, and the `appProfileId`
  filter.
- **Desktop app**: send the report after each change in the mapping step (map,
  unmap, rename, enable, disable) and once on connect, to each organization it
  holds a desktop connection in, listing only registered and enabled profiles,
  and send `PlatformSession.mapping` with each session.
- **Hosted MCP gateway and docs**: nothing in the Worker (it forwards the tool
  unchanged); the tool list and counts in the public docs change when Cloud
  serves the tool.
