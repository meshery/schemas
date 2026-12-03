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
carries them forward from the stored row), so a reconnect or an edit never wipes
a report; only the report writes them.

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
| `appProfile.id` | the id of the desktop app profile, stable across renames |
| `appProfile.name` | the name it has now; a rename changes only this |
| `chromeProfile.directory` | Chrome's profile folder name, for example `Default` or `Profile 3` |
| `chromeProfile.displayName` | the name Chrome shows for the profile |
| `mappedFor.isDefault` | `true` when the mapping serves every platform no other mapping of the same app profile names |
| `mappedFor.platforms` | the platforms it serves; absent or empty exactly when `isDefault` is `true`, at least one otherwise |
| `mappedAt`, `updatedAt` | optional, the install's own clock |

The `isDefault` rule is stated in the schema description and enforced by Cloud
with `400`; the schema does not encode it as `oneOf` or `if/then` because the
Go and TypeScript generators handle those poorly (see the deviation notes in the
change record).

The app profile type is generic (`appProfile`) because it is new. The shipped
`PlatformSession.blowhornProfile` keeps its name: desktop clients send it.

## Never in a mapping

A cookie, a token, a credential, a session directory path, or the Google account
email of a Chrome profile. `appProfile.id`, `appProfile.name` and
`displayName` refuse an `@` so an email cannot ride in them.
`ChromeProfileDirectory` is a bare folder name: it holds no `/` or `\` and is
not `.` or `..` (an RE2-safe pattern, since the generators and `kin-openapi`
do not accept lookaheads). `PlatformSessionChromeProfile.directory` keeps its
looser shape for back-compat. `TestChromeProfileMappingShapesCarryNoSecrets`
fails when a property with a secret-looking name is added.

## Identity and duplicates

Within one install a mapping is identified by (`appProfile.id`,
`chromeProfile.directory`). A report with two mappings of the same identity is
refused with `400`; so is a `mappedFor` that breaks the `isDefault` rule, a
directory that is `.`/`..` or holds a separator, and any key the schema does not
name. A `400` problem names the location and the failed rule, never the value. A
report lists at most 64 mappings.

## Cleared versus not reported

`ChromeProfileMappingReportState`:

- `reported`: the last report listed at least one mapping;
- `cleared`: the last report was empty (stored as an empty list, `reportedAt` set);
- `not_reported`: the install never reported mappings (`reportedAt` absent).

The PUT answer is only ever `reported` or `cleared`. The read returns all three,
so "the user unmapped everything" is distinguishable from "the app never told
us".

## How sessions link

`PlatformSession.mapping` (`ChromeProfileMappingRef`: `appProfileId`,
`directory`) names the mapping of the same install that holds a sign-in. New
clients send it; `blowhornProfile` and `chromeProfile` stay accepted and
returned for clients that predate it. A `mapping` that the install's current
mappings do not hold is stored as sent and reads as "no longer mapped": the two
reports are independent, so neither must precede the other.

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
- the read returns the caller's own installs and, for an organization owner or
  admin, every install of the organization; `installationId` and `ownerUserId`
  filters only narrow, and another user's `ownerUserId` matches nothing for a
  non-admin;
- the report is owner-only: another user's install, a non-member, or no such
  connection all answer `404` and store nothing, whatever the caller's role;
- an MCP-only token is refused with `403` on the report: no tool writes.

`totalCount` counts only visible rows after scoping and filters. Rows are
ordered by `ownerUserId`, then `hostname` (byte-wise, absent last), then
`installationId`, then `connectionId`, so an admin's view is grouped by owner and
pages are stable.

## Read rules

One row per visible live `desktop` connection (`ChromeProfileMappingInstall`),
including installs with no mappings, so a second computer can see that the first
exists, its host name and what it mapped. Of the connection's metadata only
`hostname`, `os`, `computerId`, `lastSeenAt`, the mappings and
`chromeProfileMappingsReportedAt` are returned, never a credential, cookie,
token or Google account email. `status` and `lastSeenAt` follow the heartbeat
rule of `recordConnectionHeartbeat`.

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
  organization-scoped, `404` when nothing matches, `400` for duplicates, a broken
  `isDefault` rule, a bad directory or an extra key, `403` for an MCP-only
  token), carry the two fields forward in a registration and in
  `updateConnection`, key both routes with `View Connections`, serve
  `getChromeProfileMappings` with the visibility and ordering rules, and add the
  tool to the hosted catalog.
- **Desktop app**: send the report after each change in the mapping step (map,
  unmap, rename, enable, disable) and once on connect, listing only registered
  and enabled profiles, and send `PlatformSession.mapping` with each session.
- **Hosted MCP gateway and docs**: nothing in the Worker (it forwards the tool
  unchanged); the tool list and counts in the public docs change when Cloud
  serves the tool.
