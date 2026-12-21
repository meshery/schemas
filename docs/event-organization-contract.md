# Event organization contract

`schemas/constructs/v1beta3/event` is the wire contract for a recorded event
(`event_trackers`), listing those events, and marking the caller's events as
read. `organizationId` says which organization an event belongs to. `getEvents`
`scope` says whose events a caller is allowed to list.

## `organizationId`

`Event.organizationId` is required and read-only. The server sets it and
clients never send it in a body:

- A user action is recorded in the organization the signed-in caller works
  in. On `createEvent` that is decided by the order below.
- A system event that refers to a resource belongs to that resource's
  organization.
- A provider-level system event with no tenant belongs to the provider
  organization.

The wire name is `organizationId`. The database column is `organization_id`.
The value is a UUID and is always present, so generated Go uses a non-pointer
UUID (`x-go-type-skip-optional-pointer: true` on the required field). It is
absent from `EventPayload` and from every request body in this construct.

`EventResult` (`event.yaml`) is the page item `getEvents` returns. It joins
user profile fields (`firstName`, `lastName`, `email`, `provider`) and also
carries a read-only `organizationId`, so an organization-scope listing shows
which organization each row belongs to. It is optional there because the list
is a projection; the server fills it for every row.

The same page item carries, as optional properties, the row fields Layer5
Cloud's `getEvents` serves on every row: `id`, `actedUpon`, `operationId`,
`severity`, `status`, `metadata` (the same nullable free-form object as
`Event.metadata`. On an error event, `metadata.error` is an EventError when
present, except that a design validation event whose operation did not
complete (`status` `error`) carries it as a DesignEventOperationError. Rows
recorded before EventError carry MeshKit's Go field names instead (`Code`,
`Severity` as a number, `ShortDescription`, `LongDescription`,
`ProbableCause` and `SuggestedRemediation` as lists); readers fall back to
those keys when `code` is absent and treat their flat lists as unpaired),
`updatedAt` and `deletedAt`. They are not required, so a row recorded
without them still validates. (#1353)

### Organization of a `createEvent` (`POST /api/events`)

`createEvent` takes the optional `X-Current-Orgid` header. It is not the shared
`currentOrgId` parameter: a create never answers 404 or 409 over its
organization. For a signed-in caller the first rule that holds decides:

1. `X-Current-Orgid` names an organization the caller is a live member of, on
   any host. A holder of View All Organizations may name any organization.
   A header naming an organization the caller is not in is not refused: it
   gives no organization, so step 2 is skipped and the request goes on to
   step 3. Only an empty or malformed value counts as no header.
2. On a custom domain, the caller's organization under that domain: the
   organization the caller acts in inside the domain's subtree of
   organizations. A caller with none there keeps going; the domain
   organization is never the fallback.
3. The caller's selected organization, else their only live membership, when
   it is one of their live memberships.
4. The organization the event's own fields resolve to, when the caller is a
   live member of it. An event's `actedUpon` never overrides the caller's own
   selection in steps 1 to 3.
5. The Provider Organization.

The value `all` is not an organization. A holder of View All Organizations who
sends it on the canonical host is stored in the organization the event's own
fields resolve to (step 4), even over their own selection.

A public special token names no caller, so it ignores the header. On the
canonical host its event goes to the organization the event's own fields
resolve to (the Provider Organization when they name none); on a custom domain
it goes to the host's organization.

A create is never refused over its organization. So a header naming an
organization the caller is not in, or a mistyped or stale ID, still answers 201
(or 200 for a legacy create) with the event stored elsewhere. A client that
needs to know where an event went reads the returned `organizationId`: a
signed-in caller's create answers the stored event, so the field is there. A
public special token call may be answered 200 with no body, as meshery-cloud
answers it; then the call cannot read the organization back.

The header also picks the scope of `idempotencyKey` and `correlationKey`
(caller and organization). A client that retries, sends an occurrence or
resolves a condition must send the same explicit `X-Current-Orgid` value each
time. Without the header the later steps decide, and their answer can change: on
a custom domain the caller's organization under that domain comes first, then
the selected organization. If the caller has left the organization of the first
call, a retry or follow-up without the header resolves to the organization the
caller now uses: a retry can record a second event there, and a follow-up can
close or open a condition there. The returned `organizationId` shows where each
event was stored.

## `getEvents` scope

`GET /api/events/list` (`getEvents`) takes the `eventsScope` query parameter
(`name: scope`, not required):

| Value | Meaning |
| --- | --- |
| `user` | Default. Only the caller's own events. Same behavior as before this parameter existed. |
| `organization` | Every member's events in the caller's session organization. Requires organization administration permission in that organization. Callers without it get `403`. |

The `403` uses `MeshkitError403`, the same response `getEventsAggregate`
uses. Omitting `scope` is `user`.

## `getEvents` filter

`GET /api/events/list` (`getEvents`) takes the `filter` query parameter as a
JSON-encoded string. Its shape is `EventsFilter` in
`schemas/constructs/v1beta3/event/api.yml` (`components/schemas`), mirroring
the fields meshkit `models/events.EventsFilter` accepts today (`action`,
`category`, `limit`, `offset`, `order`, `provider`, `search`, `status`,
`severity`, `sortOn`, `actedUpon`, `owner`, `systemId`) plus two time bounds:

| Field | Meaning |
| --- | --- |
| `createdAfter` | RFC 3339 timestamp; only events recorded at or after it are returned. Inclusive. Omit for no lower bound. |
| `createdBefore` | RFC 3339 timestamp; only events recorded at or before it are returned. Inclusive. Omit for no upper bound. |

Every field is optional and unknown fields are ignored. The bounds let a
client page one time window instead of the organization's whole run history
(blowhorn-ai/blowhorn#2222). The server applies them once meshkit adds the
fields and Cloud applies them in `EventTrackerDao.GetAllEvents`
(`created_at >= ?` / `created_at <= ?`); until then a filter carrying the
bounds is accepted and the bounds are ignored
(meshery/schemas#1397).

## `getEvents` pagination and `EventsPage.readCount`

`GET /api/events/list` (`getEvents`) accepts the canonical `pageSize` query
parameter alongside the deprecated `pagesize` alias (`pagesizeLegacy`).

`EventsPage` returns `readCount` alongside `page`, `pageSize`, `totalCount`,
and `data`: the count of events with status `read` in the acting organization
(or the caller's own events), ignoring filters, search, and paging.

## Mark all events as read

`POST /api/events/mark-all-read` (`markAllEventsRead`) marks every unread event
owned by the authenticated caller as read. The server derives the caller from
the authenticated session; the operation accepts neither a request body nor a
user ID parameter. System-owned events are unchanged.

The operation returns `200`, `400`, `401`, `429`, or `500`. Its `200` body is a
closed `MarkAllEventsReadResponse` object whose required `message` property is
a human-readable status string.
