# Platform session contract

A social account that Blowhorn acts as lives in a browser session on one
computer. Cloud already knows the account (a connection of kind `x`,
`linkedin` or `reddit`, mapped to a profile) and the computer (a `desktop`
connection with a host name and a heartbeat). It did not know which computer
holds which account, in which Chrome profile, or when the sign-in was last
checked. This contract adds that link, so an agent connected to the hosted MCP
server can answer "where is X @blowhorn_ai signed in?".

Everything here is in `schemas/constructs/v1beta3/connection/api.yml`.

## The pieces

| Piece | Operation | Who calls it |
| --- | --- | --- |
| The report | `PUT /api/integrations/connections/desktop/{installationId}/platform-sessions` (`reportDesktopPlatformSessions`) | the desktop app, with its own API token |
| The answer | `GET /api/integrations/platform-sessions` (`getPlatformSessions`, `x-mcp`, scope `connections:read`) | an agent, through the hosted MCP server |

No new store: the report is kept in the `desktop` connection's metadata, in the
two server-written fields `platformSessions` and `platformSessionsReportedAt`,
as `tokenId` is. A `desktop` registration and `updateConnection` both ignore a
value for either (the server carries them forward from the stored row), and
`patchConnectionMetadata` (not yet served; meshery/meshery#27712) refuses
either with `409`, so a reconnect or an edit never wipes a report; only the
report writes them.

## What a session carries

`PlatformSession` is the unit, and the only one the desktop writes:

| Field | Meaning |
| --- | --- |
| `platform` | `x`, `linkedin`, `reddit`, and so on, lowercase |
| `handle` | the account handle without a leading `@`; absent when the check could not read it |
| `state` | `signed_in`, `signed_out` or `unknown` |
| `lastVerifiedAt` | when the install last checked the sign-in |
| `blowhornProfile` | the name of the Blowhorn profile the account is mapped to on that computer |
| `chromeProfile` | `directory` (for example `Profile 1`) and `displayName`, the Chrome profile that holds the sign-in |
| `identity` | `ok`, `drift`, `missing` or `unknown`: whether the Chrome profile still shows the expected account |
| `socialConnectionId` | the id of the connection that is the account itself, when mapped |
| `expiresAt` | when this sign-in ends, as the install read it at `lastVerifiedAt`: the earliest login cookie expiry in the session's Chrome profile; absent when it could not be read |

The desktop builds each entry from what it already reads locally: `profile
status --check-platform`, `chrome profiles` and `profile accounts`. The schema
is the contract; the desktop projects its own output onto it.

## Sign-in expiry

Each discovered sign-in records when it ends, in two places: on the session
itself, and on the account's own connection.

**On the session.** `PlatformSession.expiresAt` is when that sign-in ends, as
the install read it at `lastVerifiedAt`: the earliest expiry among the login
cookies in the session's Chrome profile. The install sends it in each report,
and `getPlatformSessions` answers it with the session, so every computer's
sign-in keeps its own expiry. Only that time is recorded; no cookie name or
value is.

**On the account's connection.** The publishing-destination connection (a
connection whose kind is a `Platform` value) keeps one value for the account,
`DestinationConnectionMetadata.expiresAt`. It is the latest `expiresAt` among
the sessions whose `state` is `signed_in` and whose `socialConnectionId` is that
connection, since the account stays signed in until the last of them ends. A
`signed_out` or `unknown` session is not counted, even when its cookie still
carries a later expiry. A client writes the value with the rest of the
connection's metadata (`updateConnection` writes metadata keys as sent) after
it discovers or checks a session, counting the sessions `getPlatformSessions`
shows it. That read shows a caller only the computers it owns (all of them for
the organization's owner or an organization admin), so a session on a computer
the client cannot see is not counted. The stored value can then be earlier
than the account's real end, never later: it warns early, not late.

For both:

- It is absent when the expiry is unknown.
- A time in the past means signed out: that session, or, on the connection,
  the account everywhere. The stored value is what a client saw at its last
  check; a reader that needs the current state checks the sign-in again.

The meaning is declared once, as the `SignInExpiresAt` component in
`schemas/constructs/v1beta3/connection/api.yml`, and every `expiresAt` for a
sign-in references it: `PlatformSession.expiresAt`,
`DestinationConnectionMetadata.expiresAt` and the Blowhorn desktop account
projection (`BlowhornDesktopAccountMetadata.expiresAt`) do, and so does the
LinkedIn sign-in connection's metadata (`LinkedInConnectionMetadata.expiresAt`),
whose sign-in ends when its access token does.
`validation/platform_session_contract_test.go` and
`validation/blowhorn_upstream_gaps_contract_test.go` check the references and
that a value that is not an RFC 3339 date-time is refused.

## Mappings

A session links to the Chrome profile mapping that holds it through the optional
`mapping` field (`appProfileId` and `directory`). The mappings themselves, with
their app profile, platforms and report state, are reported and read through
their own contract: [chrome-profile-mapping-contract.md](chrome-profile-mapping-contract.md).
`blowhornProfile` and `chromeProfile` stay for clients that predate `mapping`;
when `mapping` is present readers use it, and the server echoes all three as
sent.

## Never in a session

A cookie, a token, a credential, a session directory path, a lock pid, or the
Google account email of a Chrome profile. Every shape sets
`additionalProperties: false`, so a body that names any other key is refused,
`handle`, `blowhornProfile` and `displayName` refuse an `@` so an email cannot
ride in them, and `TestPlatformSessionShapesCarryNoSecrets` fails when a
property with a secret-looking name is added.

## Tenancy

Multi-tenancy is enforced in Blowhorn Cloud and nowhere else. The hosted
gateway and the MCP tool pass the caller's token and the organization selector
(`X-Current-Orgid`, the tool's `organizationId` argument) through unchanged and
filter nothing. Cloud runs the same membership and permission checks as
`getConnections`:

- the organization is the selector's, else the caller's selected one;
- a caller who is not a live member of it gets `404`, as for an unknown
  organization;
- a member without the permission for the route gets `403`;
- only sessions reported by `desktop` connections of that organization that
  the caller may see are returned: the caller's own installs, and every
  install in the organization for the organization's owner or an
  administrator. Another user's install is never returned to a caller who is
  neither the organization's owner nor an administrator, and no filter widens
  that scope;
- the report is scoped the same way: an install reports only to the caller's
  own connection, in one organization, and a connection of another user is 404.

The permission is `View Connections` (Workspace Management), the key behind the
`connections:read` scope. Cloud does not key Connections routes today (see
[mcp-operation-contract.md](mcp-operation-contract.md), "Routes with no key
today"), so Cloud must key both new routes with it; until then the default-deny
gate refuses a scoped token with 403 on the read.

Cloud tests must show each of these, and at least the three that matter most:
another user's install is never returned to a caller who is neither the
organization's owner nor an administrator, a
non-member organization is 404, and a member without permission is refused.
`totalCount` is counted after the scoping and the filters, so it never reveals
another user's installs. Rows are ordered by `lastVerifiedAt` (the install's
own clock), newest first, then by `connectionId`, `platform` and `handle`.

## Read rules

`getPlatformSessions` reads `metadata.platformSessions` of the session
organization's live `desktop` connections and returns of their metadata only
those sessions, `platformSessionsReportedAt`, `hostname`, `os` and
`lastSeenAt`. (`getConnections`, also a tool, returns a connection's full
metadata, `platformSessions` included, to its owner and to the organization's
owner or an organization admin:
the same visibility.) It follows the visibility rule of `DesktopConnectionMetadata`: a
caller sees the connections it owns and, as the organization's owner or an
organization admin, all of the organization's. The
computer's `status` and `lastSeenAt` follow the heartbeat rule, so a client can
tell that a session was reported by a computer that is offline now.

`state: signed_in` with an old `lastVerifiedAt` is a claim, not proof. A client
that needs a fresh answer asks the computer to check (a write, which no hosted
tool does today).

## Example answer

```json
{
  "locations": [
    {
      "desktop": {
        "connectionId": "0b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
        "installationId": "3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
        "hostname": "MacBook-Air.local",
        "os": "macos",
        "status": "connected",
        "lastSeenAt": "2026-11-20T21:31:10Z",
        "reportedAt": "2026-11-20T21:30:02Z"
      },
      "session": {
        "platform": "x",
        "handle": "blowhorn_ai",
        "state": "signed_in",
        "lastVerifiedAt": "2026-11-20T21:30:00Z",
        "mapping": { "appProfileId": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "directory": "Profile 1" },
        "blowhornProfile": "blowhorn",
        "chromeProfile": { "directory": "Profile 1", "displayName": "Blowhorn" },
        "identity": "ok"
      }
    }
  ],
  "totalCount": 1,
  "page": 0,
  "pageSize": 10
}
```

An account that no computer reported answers `{"locations": [], "totalCount": 0, ...}`.
That means "no report", not "signed out": the account may be signed in on a
computer whose app has not reported yet.

## What each owner does

- **Schemas (this repository)**: the contract, the lint and the tests.
- **Cloud**: validate and store the report (replace in full, owner-scoped,
  organization-scoped, 404 when nothing matches, 400 for duplicates (same platform and handle, handles
  compared case-insensitively), an
  unknown `socialConnectionId` or an extra key, 403 for an MCP-only token),
  carry the two fields forward in a registration and in `updateConnection`,
  key both routes with `View Connections`, serve `getPlatformSessions` with the
  visibility rule, and add the tool to the hosted catalog. Store and answer
  each session's `expiresAt` as sent.
- **Desktop app**: send the report after each session check and after each
  Chrome mapping change, and once on connect, with each session's
  `expiresAt` when it can read it, and keep the account connection's
  `expiresAt` by the rule in [Sign-in expiry](#sign-in-expiry). Send
  `expiresAt` in a report only once Cloud runs a schemas release that has it:
  the report is closed, so an older Cloud refuses the key.
- **Hosted MCP gateway and docs**: nothing in the Worker (it forwards the
  tool unchanged); the tool list and counts in the public docs change when
  Cloud serves the tool.
