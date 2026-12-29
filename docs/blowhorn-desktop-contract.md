# Blowhorn desktop aggregate reads contract

`schemas/constructs/v1beta3/blowhorn_desktop` defines three read-only,
cloud-only (`x-internal: ["cloud"]`) reads that answer in one call what the
Blowhorn desktop otherwise assembles from many existing routes
(layer5io/meshery-cloud#6684, #6685 and #6687). They are additive: every
existing route, parameter, offset paging envelope (`page`, `pageSize`,
`totalCount`) and response shape stays as it is, so released desktops
(3.0.x) keep working byte for byte.

| Route | Operation | Answers |
| --- | --- | --- |
| `GET /api/blowhorn/desktop/shell` | `getBlowhornDesktopShell` | `BlowhornDesktopShell` (`blowhorn_desktop.yaml`) |
| `GET /api/blowhorn/desktop/activity?view=posts\|routines&cursor=&limit=` | `listBlowhornDesktopActivity` | `BlowhornDesktopActivityPage` |
| `GET /api/blowhorn/desktop/revision` | `getBlowhornDesktopRevision` | `BlowhornDesktopRevision` |

The construct is a [read-through construct](schema-authoring-reference.md#read-through-constructs-have-no-stored-row):
nothing is stored, so it declares no `id`, `createdAt`, `updatedAt` or
`deletedAt` and has no `*Payload`.

## What the desktop reads today, and what replaces it

The desktop (Blowhorn 3.0.x) reaches Cloud through its CLI. Per shell refresh
and per activity page it sends these reads, each paged at 100 with `page`:

| Desktop surface | Existing routes | Construct | Replaced by |
| --- | --- | --- | --- |
| Organization pause and stop | `GET /api/identity/orgs/{orgId}/preferences` (two or three times per cycle) | v1beta2 `OrgMetadata.preferences` (`schedulePause`, `riskDefaults`) | shell `preferences`, `scheduleStop` |
| Profiles | `GET /api/profiles` (three to five times per command) | v1beta3 `Profile` | shell `profiles[].profile` |
| Accounts and status | `GET /api/profiles/connections`, `GET /api/integrations/connections?kind=...`, then `GET /api/environments/{id}/connections` and `GET /api/profiles/{id}/connections` per unresolved profile | `ProfileConnectionMapping`, v1beta3 `Connection` | shell `profiles[].accounts` |
| Members | `GET /api/identity/orgs/{orgId}/users` | v1beta2 `UsersPageForAdmin.data` (read as `User`) | shell `members` |
| Counts | counted client-side from the lists | - | shell `counts` |
| Posts | `GET /api/content-items` | v1beta3 `ContentItem` | activity `view=posts` |
| Routines | `GET /api/schedules`, its live claim in `Schedule.claim` | v1beta3 `Schedule`, `Claim` | activity `view=routines` |

The desktop still reads an account's secret through `getCredentialById`, by
the account's `credentialId`; the shell never carries it.

The desktop reads the organization stop from `preferences.scheduleStop` of
`getOrgPreferences`, but Cloud never serializes the stop there (it is read
only through `getOrgScheduleStop`), so a released desktop never sees a stop.
The shell carries the stop as its own `scheduleStop` member; the desktop's
read of it is a Blowhorn fix.

## Embedded constructs

Every embedded object is the existing construct by `$ref`, with the field
values its own route answers:

| Field | Construct | As answered by |
| --- | --- | --- |
| `preferences` | v1beta2 organization `Preferences` | `getOrgPreferences` to a live member (`schedulePause` included) |
| `scheduleStop` | v1beta3 `ScheduleStop` | `getOrgScheduleStop` |
| `profiles[].profile` | v1beta3 `Profile` | `getProfiles` |
| `profiles[].accounts[]` | `BlowhornDesktopAccount` (new, see below) | `getConnections`, `getProfileConnections` |
| `members[]` | v1beta3 user `SearchableUser` | `getUsersForOrg`, projected |
| `rows[].contentItem` | v1beta3 `ContentItem` | `listContentItems` |
| `rows[].schedule` | v1beta3 `Schedule` (its live claim in `claim`) | `listSchedules` |
| `rows[].claim` | v1beta3 `Claim` | `listClaims` |

## No secrets

No answer carries a secret, a token, a credential or key material.
`validation/blowhorn_desktop_contract_test.go` walks every schema the three
answers reach and fails on such a property at any depth.

- **Accounts.** No existing shape carries what the desktop needs (`url`,
  `metadata.url`, `credentialId`, `owner`) without the rest of `Connection`.
  `ProfileConnectionSummary` drops them, and `Connection` itself carries an
  open `metadata` that can hold install details and provider tokens. So
  `BlowhornDesktopAccount` is a new, closed projection of `Connection`. Each
  of its fields has the name, type and value of the `Connection` field it
  copies, `status` included as the connection routes present it.
  `credentialId` is a reference only. `metadata` keeps only the keys
  `DestinationConnectionMetadata` declares (`url`, `userId`, `expiresAt`)
  and is closed. `expiresAt` is when the account's sign-in ends, as the
  client last read it (the shared `SignInExpiresAt`; see
  [platform-session-contract.md](platform-session-contract.md#sign-in-expiry)).
- **Members.** `getUsersForOrg` serializes each member's raw `preferences`,
  which can hold a `grafanaApiKey`. The shell uses `SearchableUser` instead
  (id, username, names, email, avatar, `deletedAt`), which has no roles,
  preferences or login metadata. Those are all the member fields the desktop
  reads.

## Organization scope and authorization

Each read acts only in the session organization (`X-Current-Orgid`, then
the user's selected organization), and only for a live member of it. The
membership check is in the same SQL that reads the rows. An
`X-Current-Orgid` naming another organization, or one that does not exist,
answers the same `404`, and a guest session answers `403`. Every key is
checked in the session organization on every request. No authorization
decision is cached between requests or within one.

| Part | Key (existing) | Without it |
| --- | --- | --- |
| shell `preferences` (with `schedulePause`) | live membership | always present |
| shell `scheduleStop` | View Schedules | left out, `stop` in `withheld` |
| shell `profiles` | `getProfiles` visibility (owner, represented user, workspace member or org admin with View Profiles) | only the profiles the caller can see |
| shell `profiles[].accounts` | `getProfileConnectionMappings` (View Profiles: every visible profile; else owned only) | `accountsVisible` false, `accounts` empty |
| shell `members`, `counts.members` | live membership | always present |
| shell `counts.profiles` | as `profiles` | always present |
| shell `counts.posts` | View Content Items and the Blowhorn browser automation plan feature | left out, `posts` in `withheld` |
| shell `counts.routines` | View Schedules | left out, `routines` in `withheld` |
| activity `view=posts` | View Content Items and the plan feature | `403` |
| activity `view=routines` | View Schedules | `403` |
| posts row `schedule` | View Schedules | left out of every row, `schedule` in `withheld` |
| posts row `claim` | View Claims | left out of every row, `claim` in `withheld` |
| revision | live membership | always answered |

A missing key never refuses the shell. A part that fails to read fails the
call with `500`, so a served answer never drops a part silently.

The reads carry no `x-mcp`. Their parts are gated by keys of several scope
keychains, so no single scope can bound them, and the shell lists members'
email addresses. Each part is already a hosted tool on its own route
(`mcpNeverAnnotated` in `validation/mcp_operation_contract_test.go`).

## Activity rows and paging

- `posts`: one row per live content item, ordered by `rowNumber` then `id`,
  ascending. `schedule` is the live schedule with `targetType`
  `content_item` and `targetId` the item (the most recently updated when
  several). `claim` is the item's own live claim (`resourceType`
  `content_item`). While Meshery Cloud's thread switch is on, an item that
  carries a `threadId` has no row and is not counted in `counts.posts`, as
  in `listContentItems` (see
  [Turning threads on and off](content-item-contract.md#threads)).
- `routines`: one row per live schedule, ordered by `updatedAt` then `id`,
  descending, its live claim in `schedule.claim`, exactly as
  `listSchedules` answers it.
- A live claim is `active` with `expiresAt` not yet passed when read.
- `cursor` and `limit` are the core cursor parameters (`limit` 1 to 500,
  100 by default; see [cursor paging](http-api-design.md#cursor-paging)).
  The cursor is opaque, carries the last row's sort key and its view, and is
  answered `400` with the other view or when the server did not issue it.
  `view` is required; a missing or unknown one is `400`.
- A routine updated while a client pages moves to the front of the order.
  The page's `revision` then differs from the first page's, and the client
  restarts.

## Revision token

`BlowhornDesktopRevisionToken` is an opaque string of 1 to 128 URL-safe
characters. The shell's `revision`, every activity page's `revision` and
`getBlowhornDesktopRevision` answer the same token while the organization's
desktop data is unchanged, and a different one after any change to data
those reads serve, including a live claim passing its `expiresAt`. Clients
compare tokens for equality only, and never parse or order them. The shell
reads all its parts and its token in one database snapshot. The revision
read does a small, bounded amount of work and answers no record data, so it
needs live membership and no key.

## Rate limiting

Every operation declares the shared `429` (`MeshkitError429`). The Cloud
implementation gives `/api/blowhorn/desktop/*` its own per-user rate family
in `server/router/rate_limit.go` (part of meshery-cloud#6684).
