# Request contract

`schemas/constructs/v1beta3/request` is a generic request for a decision: one
thing that a person with the right to decide it has been asked to decide, about
a subject. It is the one request construct. Other kinds of request (catalog
publish, sign-up) are still separate Cloud constructs today and may move onto it in a
later change; this construct is defined here only once.

## Shape

| Field | Meaning |
| --- | --- |
| `id` | Server-generated. |
| `organizationId` | The organization of the subject. Never client-settable. |
| `kind` | What is being decided. `content_item_approval` is the only kind. |
| `subjectType`, `subjectId` | The subject, by construct name in snake_case and ID. Fixed by the kind. |
| `requesterId` | The user on whose behalf the write was made. |
| `createdByClient` | OAuth client ID of the AI app behind the write. Empty for a person. |
| `status` | `pending`, `approved`, `denied` or `superseded`. Decided once, or superseded once, then final. |
| `decidedBy`, `decidedAt` | The deciding user and time. Absent while pending. A superseded request has `decidedAt` (the edit time) and no `decidedBy`. |
| `note` | The note the decider left. Optional. |
| `createdAt`, `updatedAt` | Timestamps. |

There is no `deletedAt`: decided requests are kept as history.

Requests are created by the server, not by a client call, so the construct has
no create operation and no create payload. The only payload is
`RequestDecisionPayload` (`note`, optional), taken by approve and deny.

## Operations

| Operation | Route | Notes |
| --- | --- | --- |
| `listRequests` | `GET /api/requests` | Filters `kind` and `status`. Paged with `page` and `pageSize`, newest first. |
| `getRequest` | `GET /api/requests/{requestId}` | `400` when `requestId` or `X-Current-Orgid` is not a UUID. |
| `approveRequest` | `POST /api/requests/{requestId}/approve` | Optional note. `409` when the request is not pending, whatever its subject (decided, or superseded by a content edit or a soft delete of the subject); `404` when the request is pending and its subject is hard-deleted, or the request is unknown. |
| `denyRequest` | `POST /api/requests/{requestId}/deny` | Optional note. `409` when the request is not pending, whatever its subject (decided, or superseded by a content edit or a soft delete of the subject); `404` when the request is pending and its subject is hard-deleted, or the request is unknown. |

All four are `x-internal: ["cloud"]`. The schema lint (Rule 48) refuses
`x-mcp` on `approveRequest` and `denyRequest`: deciding is a human act in the
app, so no AI app tool can approve or deny. `listRequests` and `getRequest`
are hosted MCP read tools under the `approvals:read` scope (keychain Request
View, which carries View Requests and no deciding key), so an AI app can see
that its write waits for a person and what the person decided. Their tool
descriptions say that no tool approves or denies and that the app should tell
the person a pending item needs their decision in the app. Both accept the
optional `X-Current-Orgid` and declare the shared `409`
`OrganizationSelectionRequired`.

## Kinds name the key that decides them

`RequestKind` carries two maps keyed by kind: `x-decision-key`, the generated
constant name (in `models/permissions`) of the permission key that may decide
the kind, and `x-subject-type`. A kind is added together with its deciding key
and its handling here.

| Kind | Subject | Deciding key | Roles |
| --- | --- | --- | --- |
| `content_item_approval` | `content_item` | Decide Content Item Approvals (Catalog Management / Content Items) | Org Admin, Provider Admin |

Reading requests (`listRequests`, `getRequest`) takes View Requests (Workflow
Management / Requests), seeded to User, Team Admin, Workspace Admin, Org Admin
and Provider Admin. `validation/mcp_operation_contract_test.go` checks that each
kind names an existing key and that no OAuth scope keychain carries a deciding
key.

## `content_item_approval`

1. Any client inserts a content item, a person in the app or an AI app
   (`createdByClient` set). `approved` is not in `ContentItemPayload`. The
   insert resolves the item's effective approval
   ([Approval policy](content-item-contract.md#approval-policy)). When it is
   required, the item lands `approved` false and Cloud creates a `pending`
   request in the same transaction as the item (if either write fails, neither
   is kept), so an item inserted unapproved never lacks its request. That
   request's subject is the item, and its `requesterId` and `createdByClient`
   come from the session or token. After insert, the
   [open-request invariant](content-item-contract.md#the-open-request-invariant)
   governs the request, with its denial and soft-delete exceptions. When it is
   not required, the item lands `approved` true and no request is created. A content edit re-resolves the approval the same way
   ([Approval on a content edit](content-item-contract.md#approval-on-a-content-edit)):
   it supersedes the open request, if any, and opens a fresh pending one
   whenever it leaves the item unapproved, whatever the resolved approval; an
   approved item under not required opens none. A change to `approvalPolicy`
   alone re-resolves the approval too ([Approval on an `approvalPolicy` change](content-item-contract.md#approval-on-an-approvalpolicy-change)):
   only one whose result is required resets an approved item, which then
   opens a pending request unless one is pending. Under either result, an
   unapproved item with no open request gets one
   ([the open-request invariant](content-item-contract.md#the-open-request-invariant)).
   A retraction (`retractContentItem`) holds the item whatever its policy and
   opens a pending request unless one is open, with the retracting caller as
   `requesterId` and `createdByClient`
   ([Retract](content-item-contract.md#retract)); approving that request is
   how a person undoes the retraction.
2. A person with the deciding key calls `approveRequest`. In one transaction the
   request becomes `approved` and the item's `approved` becomes true. `denyRequest`
   makes the request `denied` and leaves the item unapproved.
3. The client that runs the queue reads the item's typed `approved` field, never
   the request.

After insert, `approveRequest` is the only way an item's `approved` becomes
true (an insert whose effective approval is not required lands `approved` true
with no request; see
[`content-item-contract.md`](content-item-contract.md#approval-policy)). No content
item request body carries it, and the free-form `data["Approved?"]` column never
sets it (see
[`content-item-contract.md`](content-item-contract.md#migrating-from-the-approved-column)).
Deciding needs Decide Content Item Approvals and is never an AI app tool, so an
AI app cannot approve any item, including one it wrote.

A request is decided once, or superseded once (see below). A decision on a
request that is not `pending` answers `409` and changes nothing.

## Superseded requests

A content edit changes what the request is about, so the request no longer
describes the content. In the same transaction as the edit, the server closes
the item's open request as `superseded`: `decidedAt` is set to the edit time,
`decidedBy` and `note` are omitted, and nothing is approved. When the edit leaves
the item unapproved, a fresh pending request opens for the content as it now is,
whatever the resolved approval, so the item stays unapproved until a decider
approves that request. This is the
[open-request invariant](content-item-contract.md#the-open-request-invariant).

A soft-delete of the subject supersedes the request the same way, in the same
transaction as the delete: the request is closed as `superseded` with
`decidedAt` set to the delete time and no `decidedBy` and no `note`, and no new
request opens, because the item is gone. The request does not stay pending on a
deleted subject. A soft-deleted unapproved item therefore has no open request;
the open-request invariant covers live items only.

Approving or denying a superseded request answers `409` and changes nothing, so
an approval always applies to the content as of the open request. A policy change
alone never supersedes a request, because the content did not change.

## Deciding a request whose subject is gone

`approveRequest` and `denyRequest` read the subject in the same transaction as
the decision and answer as follows. Every answer that is not a decision changes
nothing: the request stays as it was.

| The request | The subject content item | Answer |
| --- | --- | --- |
| Pending | Live | `200`, decided |
| Not pending (decided, or superseded by a content edit or a soft delete of the subject) | Any | `409` |
| Pending | Hard-deleted (no row) | `404` |
| Unknown, or in another organization | Any | `404` |

A soft-deleted subject answers `409` because the delete closed its request as
`superseded`, so the request is not pending and is never changed. It is kept
as history and still appears in `listRequests` with that status. A
hard-deleted subject answers `404`, the same answer as an unknown request.
Neither case approves anything: `approved` is set only on a live subject.

## Consumers

- **Cloud** creates a request for each inserted content item whose effective
  approval is required, for each content edit that leaves the item unapproved
  (after superseding the open request), for each policy change whose result is
  required on an approved item, for each content edit or policy
  change that leaves an unapproved item with no open request, and for each
  retraction of an item with no open request. A write that
  changes nothing opens none. It supersedes the open request on each
  content edit and on each delete, and decides requests in a transaction with the subject,
  answers `404` and `409` as in the table above, checks the kind's deciding key
  in the session organization, and serves the four routes.
- **Desktop and web apps** list pending requests and call approve or deny. A
  superseded request is shown as closed, with no decider.
- **The hosted MCP server** exposes `listRequests` and `getRequest` as read
  tools (`approvals:read`, keyed by View Requests) and never exposes approve
  or deny.
