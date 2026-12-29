# Content item contract

`schemas/constructs/v1beta3/content_item` is an organization's queue of
content: fingerprinted values keyed by organization and row number, with
conditional updates. The posting client is its consumer. This page records
what `data` holds and who may write each key, the three ways an item changes
(replace, merge, retract), the thread fields, what is deliberately not in the
contract, and the approval rules.

## The `data` blob

`data` holds the item's content values under the posting client's own key
names. They are published snake_case keys of stored items, the wire contract
of every item already in the queue, so they keep their spelling. The schema
types them as `ContentItemData`; the Go type of `data` stays `core.Map`, so a
stored key outside the typed set survives a round trip.

| Key | Type | Meaning | Written by |
| --- | --- | --- | --- |
| `platform` | `ContentItemPlatform` | Where the item posts. | any writer |
| `approved` | boolean | Marked ready, the first posting gate. Absent or `false` is a draft. | any writer, an AI app included |
| `promote_on` | RFC 3339 `date-time` with a zone, or `null` | The earliest time the item may post. | any writer |
| `message_text` | text, at most 40000 | The post body, a comment's text, a YouTube description. | any writer |
| `title` | text, at most 300 | Hacker News, Reddit and YouTube titles. | any writer |
| `destination` | text, at most 2048 | `r/<name>`, a Slack channel or person or link, a Hacker News link, a LinkedIn Group or Page destination name. Absent is the profile's own feed. | any writer |
| `encoded_post` | text, at most 40000 | The pre-encoded form of a LinkedIn feed post. | any writer |
| `image_url`, `video_url`, `gdrive_link` | empty or an `http(s)` link, at most 2048 | Media, fetched without credentials when the item posts. | any writer |
| `amplify` | text, at most 2048 | The X or LinkedIn post to repost, or the GitHub issue or pull request to react to. | any writer |
| `comment_on` | empty or an `http(s)` link, at most 2048 | The post to comment on with `message_text`. | any writer |
| `date_promoted` | text, at most 65535 | When it was posted: set means posted. | the posting client (result key) |
| `promotion_link` | text, at most 65535 | The link of the published post. | the posting client (result key) |
| `extra.Visibility` | `private`, `unlisted`, `public` | YouTube only. | any writer |
| `extra.Short`, `extra.Community` | `yes`, `no` | YouTube only. | any writer |
| `extra["Approved by"]` | text, at most 500 | Who marked the item ready, and when. Display only. | a person, through the app (record key) |
| `Approved?` | boolean | The mirror of the typed `approved`. | the server only |

Every typed key is optional and, except `platform`, may be `null`, which
reads as absent. `extra.Short` and `extra.Community` stay the text `yes` or
`no` because that is what the posting client reads and stores; a boolean
would change the stored shape of every YouTube item. Keys
outside the typed set are kept as given and the posting client reads them as
part of `extra`; new writers put such values under `extra`.

**Platforms.** `ContentItemPlatform` lists the platforms the posting client
publishes to (`SUPPORTED_POST_PLATFORMS` in the Blowhorn engine): `linkedin`,
`x`, `twitter`, `reddit`, `hn`, `slack`, `bluesky`, `github`, `youtube`,
`layer5` and `meshery`. Bluesky has one value, `bluesky`; the alias `bsky` is
not in the enum. `twitter` reads as `x`; new writers use `x`. `layer5` and
`meshery` are blog platforms the posting run refuses at posting time.

The enum lists only the canonical lower-case values, which generated clients
and the hosted MCP server send. Matching is case-insensitive: on create,
replace and merge the server accepts a listed platform in any case, and
`bsky`, and stores the canonical value (`Bluesky` and `bsky` are stored as
`bluesky`). A value stored in another form is answered in canonical form, as
[Stored items match on read](#the-data-blob) says, so a read item's platform
always validates. An unknown platform is refused with `400`. The posting
client reads a platform the same way.
`validation/content_item_contract_test.go` pins the list.

**Why `approved` is a boolean only.** An older posting client reads any
non-empty value as ready, so the text "no" would post. A boolean is the only
value whose meaning every client agrees on.

**Validation.** A write is checked against `ContentItemData` for each key
whose value it changes (on insert, every key), and a value outside it is
refused with `400` and nothing is written. A key sent back as stored is never
refused, so a write-back of an item stored before `data` was typed (a
`promote_on` that is a date alone, say) keeps working. The hosted MCP server
validates tool arguments against the whole schema, so an AI app sends valid
values for every key it sends; `updateContentItemFields` lets it change one
key without resending the others.

**Stored items match on read.** A read answers `data` against
`ContentItemData`, so items stored before `data` was typed are normalized once
by the server, the way the posting client already reads them: `promote_on` to
an RFC 3339 instant in UTC, `approved` to a boolean (a value the posting
client reads as true becomes `true`), `platform` lowercased with `bsky` read
as `bluesky`, and a value that
fits no typed key moved under `extra`. After that, a write-back of a read item
always validates, through the hosted server too.

### Result and record keys are not an AI app's to write

`date_promoted` and `promotion_link` are results: the posting client writes
them after it posts, and `date_promoted` set is what keeps an item from
posting twice. `extra["Approved by"]` records the person who marked an item
ready. An AI app (a write whose access token carries an OAuth client) may send
them only as stored:

- **Insert.** A non-empty value for any of them answers `400` and nothing is
  inserted.
- **Update and merge.** A write whose result would change any of them,
  dropping one from a replaced `data` included, answers `400` and nothing
  changes. Absent, `null` and the empty string are one value here.
- A person's write and the posting client's write may change them. The
  posting client signs in with a Cloud user token, not an OAuth client, so
  its write-back is a first-party write.

They are refused, not ignored. Ignoring them would let an AI app's write look
successful while part of it was dropped, and the two forgeries it blocks are
serious: clearing `date_promoted` posts a published item again, and setting it
silently stops an item from posting. A read-modify-write that sends the keys
back unchanged, the normal way to edit with `updateContentItem`, is unaffected.

**Not content edits.** A write whose only changes are to these keys is
bookkeeping: the posting client recording a post, or a person recording who
approved. It changes the fingerprint (it is still a write a stale reader must
not overwrite) but does not re-resolve approval, so the posting client's
write-back never resets a person's approval or opens a request. The one
exception is a write that empties a `date_promoted` that was set: that puts
the item back in the queue, so it is a content edit.

## Changing an item

Three operations change an item, all conditional on its fingerprint:

| Operation | Route | What it does |
| --- | --- | --- |
| `updateContentItem` | `PUT /api/content-items/{contentItemId}` | Replaces each top-level field it sends. A sent `data` replaces the whole blob; omitted fields are kept. `expectedFingerprint` is optional on REST and required by the hosted tool. |
| `updateContentItemFields` | `PUT /api/content-items/{contentItemId}/fields` | Merges: each `data` key sent replaces that key, `data.extra` merges one level down, a key sent as `null` is removed, and every key not sent is kept. `expectedFingerprint` is required. |
| `retractContentItem` | `POST /api/content-items/{contentItemId}/retract` | Takes the item back out of the queue and keeps it. `expectedFingerprint` is optional. |

All write bodies are closed: a field a body does not declare answers `400`
and nothing is written.

**Why a merge sub-resource.** Replacing `data` whole is the hazard the
hosted writer met first: a partial `data` deletes every key it leaves out,
and dropping `date_promoted` posts a published item again. A mode flag on the
existing `PUT` would make one operation mean two things to every client and
generated type. A separate `PUT` on `/fields` keeps each operation's meaning
fixed, needs no `PATCH` (no hosted tool is a `PATCH`), and keeps the
`expectedFingerprint` rule: required, so a merge never lands on a write it did
not read. Everything else about an update applies to the merged result: the
validation of changed keys, the result and record keys, the `approvalPolicy`
key check, approval on a content edit and the open-request invariant. A merge
whose result equals the stored item changes nothing.

### Retract

`retractContentItem` is a state change, never a delete (no hosted tool
deletes). It is gated by the Retract Content Item key (Catalog Management /
Content Items), carried by the `content:write` keychain, and its hosted tool
states `destructive: true` and `idempotent: true`. In one transaction it:

1. sets `data.approved` to false, so a posting client that reads only that
   key (an older one) stops too;
2. sets the typed `approved` to false, so the item is held;
3. opens a pending `content_item_approval` request for it unless one is
   already open (requester the session user, `createdByClient` the caller's
   OAuth client), keeping the [open-request invariant](#the-open-request-invariant);
4. records `retractedAt`, `retractedBy`, `retractedByClient` and
   `retractionReason` (the optional `reason`) on the item;
5. recomputes the fingerprint.

Nothing else changes: the row stays, and so do `date_promoted`,
`promotion_link`, `mediaAssetIds`, the policy and every other `data` key.
Retracting an item that is already not ready, held and has an open request
changes nothing, the record included, and answers the item. That check comes
before the `expectedFingerprint` check, so a retry of a retraction that
succeeded answers `200`, never `409`. A held draft that was never retracted
matches too and gets no retraction record.

The retraction fields are a record of the latest retraction, kept after it is
undone. Whether the item is held is `approved`; whether it is ready is
`data.approved`.

**Undo is a person's act, in this order.** First the item is marked ready
again (`data.approved` true) by a content write. That is a content edit, so the item stays held and its
request is replaced by a fresh one for the content as written. Then a person
holding Decide Content Item Approvals approves that request in the app
(`approveRequest`, never a tool), which lifts the hold. The other order does
not work under a required policy: approving first and then marking ready is
an edit that holds the item again. An AI app may mark the item ready but
cannot approve, so it cannot undo a retraction, its own or anyone else's.

**What it does not do.** It tells no platform anything: a post already
published stays published, and a posting run that read the item before the
retraction may still publish it and record `date_promoted`. The caller reads
the item afterwards to see which happened.

## Threads

An item may belong to a thread through three fields: `threadId` (the root
item), `replyToId` (the item it answers directly) and `threadIndex` (its
position, the root counting as 0). A client posts a reply or a split thread by
sending them on `insertContentItem`. The posting run holds a reply until its
parent has posted, so it needs them.

- **Set at insert, fixed afterwards.** `updateContentItem` keeps them when they
  are omitted or equal to the stored values and refuses any other value with a
  `400`. `updateContentItemFields` and `retractContentItem` do not take them.
  They are not part of the fingerprint and a change to them is not a content
  edit.
- **Checked on insert** against the organization's live items, in the same
  transaction as the insert. `threadId` must name a live item that has no
  `threadId` of its own. `replyToId` is optional when `threadId` is
  given and never allowed without it. When given, it must name the root or a
  live item of the same thread. When omitted, the item answers the root, so
  the reader takes `threadId` as its parent. `threadIndex` is required exactly
  when `threadId` is given and must exceed the position of the item it
  answers: the one `replyToId` names, or the root (position 0) when
  `replyToId` is omitted. An item of another organization, a deleted item and a
  missing one all get the same `400`. A `threadIndex` another live item of the
  thread already holds answers `409` with `code` `thread_index_taken`.
- **`threadIndex` range.** 1 to 2147483647, so the value fits the 32-bit
  integer column Cloud stores it in.
- **Deleting a thread root freezes the thread.** Insert needs `threadId` to
  name a live item, so once the root is deleted no new item can join the
  thread. The replies already inserted stay live and keep naming the root.
  This is intended: a deleted root has no link to reply under, and letting an
  insert name a deleted item would drop the check that makes `threadId` refer
  to something real. Meshery Cloud adds no exception for a deleted root.
- **Deleting a parent** leaves the references of the items that name it as
  they are. A reply whose parent was deleted before the posting run read the
  parent's link cannot post: its readiness check needs that link, and no write
  reparents a reply or restores a parent. It stays queued, unposted, and the
  recovery is a person's: `retractContentItem` takes it out of the queue and
  keeps it, `deleteContentItem` removes it, and a new insert under a live
  parent replaces it. The posting client must treat such a reply as not ready
  rather than posting it on its own.
- **Turning threads on and off.** Cloud accepts and serves the thread fields
  only once the posting run that waits for a parent's link is deployed. A
  posting run that does not read threads would post a reply as a standalone
  post, and the claim service grants exclusion, not readiness, so nothing else
  keeps it away. Meshery Cloud therefore has an operator switch that
  withholds threaded items: while it is on, `listContentItems` leaves out
  every item that carries a `threadId` (from its rows and its `totalCount`)
  and `getContentItem` answers `404` for one. Every other read that serves
  content items as `listContentItems` answers them does the same: the Blowhorn
  desktop activity read's `posts` view (`listBlowhornDesktopActivity`) and
  the shell's `counts.posts` (`getBlowhornDesktopShell`). This holds for
  every caller, because Cloud cannot tell the posting run's reads from anyone
  else's. Inserts and other writes are unchanged. Before rolling
  the posting run back to a version that does not read threads, turn the
  switch on, and keep it on until a posting run that reads threads is back.
  Retracting or deleting the queued threaded items once is not enough on its
  own: a writer can insert a ready reply after the cleanup, and a person can
  undo a retraction, and the old run would post either one standalone. The
  two services' operators make that call together; the schema cannot enforce
  it.
- **No list filter.** `listContentItems` takes no `threadId` parameter. A
  client reads a thread by listing and grouping on the three fields. A filter
  can be added later without breaking a client; it needs the server's index
  and a decision on its ordering, so it is not in the contract.

## Not in the contract: per-item rules of engagement

Earlier releases declared `rulesOfEngagement` (a per-item Posture preset and
dials). No server ever stored them: Cloud accepted the field and dropped it
silently. It is removed from the payloads and the entity, and
the write bodies are closed, so a write that sends it answers `400` instead of
losing it.

It is removed rather than implemented because no posting client reads or sends
per-item rules; the rules come from the profile and platform settings and the
schedule's `posture`. When the posting run applies per-item rules, they come
back as a new design with the server work in the same change set: storage, the
insert checks, and the fingerprint.

## Deleting

Deleting an item (`deleteContentItem`, a person's act, never a tool) closes
its open `content_item_approval` request, if it has one, as `superseded` in
the same transaction, the same way a content edit does
([request contract](request-contract.md#superseded-requests)): `decidedAt` is
set to the delete time, and no `decidedBy` and no `note` are set. The request
is then final. `approveRequest` and `denyRequest` on it answer `409` and
change nothing, as for any request that is not pending, so a soft-deleted item
can never be approved through its old request. To take an item out of the
queue and keep it, retract it instead.

## Media assets

`mediaAssetIds` is an optional, ordered list of up to 20 distinct media asset
ids (`media_asset`, see `docs/media-asset-contract.md`): the files the item
posts, in posting order. An item refers to an asset by id, never by URL.

- Each id must name a media asset of the session organization, else `400`.
  A missing, another organization's and a deleted asset get the same `400`.
- Each id must also name a live `ready` asset, on insert and update and for
  any other writer: a `pending`, `rejected` or `expired` asset answers `400`
  too. This keeps approval honest: a `ready` asset's bytes never change, so an
  approver always reviews media whose bytes are final, and an AI app cannot
  get text approved over a file it uploads afterwards. Deleting an asset does
  not check content item references, so an item can still name an asset that
  is gone later; the posting client checks readiness when it posts.
- On update an omitted `mediaAssetIds` keeps the stored list and `[]` clears
  it: old clients send the whole item without it, and omission must never
  clear it.
- The fingerprint covers it when set; an item without it hashes as before.
- The generated Go payload omits an empty `mediaAssetIds`, so a Go client cannot clear the list through it, while TypeScript clients can send `[]`.

## Approval policy

`approvalPolicy` says whether an item needs a person's approval before it
runs. Its values are `required`, `not_required` and `inherit`, defined once as
the `ApprovalPolicy` schema in `content_item/api.yml`, which higher-level
settings reuse. The schema declares no default: an absent value means
`inherit`.

**The rules (target model).**

- An explicit `required` or `not_required` on the item always wins. Nothing
  higher overrides it.
- `inherit`, or an absent value, inherits from higher-level settings
  (workspace, profile, organization, platform), hierarchy defined in
  https://github.com/layer5io/meshery-cloud/issues/6365. This page does not fix
  their order; the server reads them in the order that issue defines.
- The user preference `agentsActWithoutApproval` is one profile-level source
  in that hierarchy, for activities written by AI apps: `true` means
  `not_required`, `false` means `required`, and an absent value sets nothing.
  It is not yet in the v1beta3 Preference schema of this repository, and a
  separate PR adds it. Where it sits relative to platform and workspace
  settings is defined in the same issue.
- If no level sets a value, approval is required (fail closed). This fallback
  is still open for confirmation in the same issue.
- AI apps can never set `approved`. `approvalPolicy` only says whether
  approval is needed; `approved` is still set only as described under
  [Approval and the client that created an item](#approval-and-the-client-that-created-an-item).

**Interim behavior: the plan decides.** The upstream platform, workspace and
profile policies do not exist yet, so the server applies this interim rule
until they do, and this PR is not blocked on the hierarchy issue:

- An explicit `required` or `not_required` wins, as above. Its source is `item`.
- `inherit`, or an absent value, resolves with source `fallback`, by the
  organization's plan:
  - **`required`** when the organization's plan has publish approval and the
    writer lacks Decide Content Item Approvals. The key is read in the session
    organization and narrowed by the token's scopes, like any key, so an AI app
    token, which never carries it, is held while a person who holds it is not.
    `createdByClient` takes no part: it is provenance only.
  - **`not_required`** otherwise: a writer who holds the key, and every write
    when the plan has no publish approval.
- Publish approval is a plan feature (`BlowhornPublishApproval`, to be added
  to `FeatureName` in `v1beta1/feature` with the plan that grants it). Until
  that value exists no plan has it, so today a write under an inherited
  policy lands with no hold. The server reads the feature from the
  organization's active subscriptions; a failure to read it fails the write
  rather than guessing.
- No higher level is read. `agentsActWithoutApproval` is not consulted during
  the interim, even when a profile sets it.
- So during the interim `approvalPolicySource` is only `item` or `fallback`.
  The other sources (`workspace`, `profile`, `organization`, `platform`) stay in
  the enum for the target model and appear once those policies exist.

**Two gates.** A held item is one gate, not the whole rule. The client that
runs the queue posts an item only when both are open:

1. **Marked ready**: the item's `data.approved` is true. It is a content value
   the writer sets, an AI app included, so an AI app marks its own item ready
   by sending `data.approved` `true`, and an item without it is a draft that
   never posts. It is content, so changing it is a content edit.
2. **No hold**: the typed `approved` is true, that is, no approval request is
   open on the item. Only the server sets it (at insert, at a content edit, at
   a policy change) and only `approveRequest` lifts a hold.

So a write is held for a person only when the organization's plan has publish
approval and the writer lacks Decide Content Item Approvals (or a person set
the item's policy to `required`);
otherwise it lands without a hold and posts once `data.approved` is true. No
AI app tool can lift a hold: `approveRequest` carries no `x-mcp` and no scope
keychain carries the deciding key. `data.approved` is not the server-owned
`data["Approved?"]` mirror described under
[Migrating from the `Approved?` column](#migrating-from-the-approved-column),
which only repeats the typed `approved`.

**Who may write it.** Only a person holding Decide Content Item Approvals in
the session organization may write a value that changes the stored
`approvalPolicy`. Any other caller who sends a changing value gets `403`, and
nothing changes. No OAuth scope keychain carries that key, so an AI app token
can never change the policy.

- **Insert.** `required` or `not_required` is a change, so a caller without the
  key who sends either on insert gets `403` and nothing is inserted. Omitted or
  `inherit` stores null, so the item inherits.
- **Update.** Omitted keeps the stored value and is not a change, so it is never
  refused. An explicit value different from the stored one is a change, and
  `inherit` returns the item to inheriting. Absent and `inherit` are one
  value: the server stores `inherit` as null, so writing `inherit` over an
  inheriting item changes nothing and is never refused.
- **Write-back.** A caller without the key that reads an item and writes it back
  whole is not refused when the policy comes back unchanged. Sending back the
  stored value is accepted and changes nothing. Only a different value, or an
  explicit `required` or `not_required` on insert, is refused with `403`.

**The insert effect.** The effective approval is resolved when the item is
inserted, and again at each content edit (see
[Approval on a content edit](#approval-on-a-content-edit)):

- Effective required: `approved` is false and a `pending`
  `content_item_approval` request is opened (see
  [`request-contract.md`](request-contract.md)).
- Effective not required: the server sets `approved` true itself and opens no
  request.

A change to `approvalPolicy` alone re-resolves the approval too; see
[Approval on an `approvalPolicy` change](#approval-on-an-approvalpolicy-change).
The result is returned read-only as `approvalRequired` (the effective value)
and `approvalPolicySource` (the level that decided it: `item`, `workspace`,
`profile`, `organization`, `platform` or `fallback`; the higher levels are
listed in their planned order, and the hierarchy issue defines them). Both are
stored in the `approval_required` and `approval_policy_source` columns. They
are written at insert, at each content edit and at each policy change, so they
always describe the stored policy. Neither is in any write payload. Items
inserted before this field shipped have neither.

## The open-request invariant

After every content edit and every `approvalPolicy` change, an unapproved live
item (one not soft-deleted) has exactly one open pending `content_item_approval`
request. This is the one statement of the rule; the approval sections below and
the operation descriptions refer back to it.

- **Insert** establishes it: a required item lands unapproved with its request,
  and a not-required item lands approved with none.
- **A content edit or `approvalPolicy` change keeps it.** A write of either kind
  that leaves an item unapproved with no open request opens a fresh pending one
  in the same transaction, whatever the item's resolved approval. An approved
  item has no request to keep.
- **A write that changes nothing opens no request and closes none.** That
  includes a whole-item write-back of the stored content and policy, so the
  invariant does not apply to it.
- **A soft-delete is the exception.** Deleting an item closes its open request
  as `superseded` in the delete transaction and opens none, because the item is
  gone. A soft-deleted unapproved item therefore has no open request, and the
  invariant does not require one. See [Deleting](#deleting) and
  the [request contract](request-contract.md#superseded-requests).
- **A denial** closes the request as `denied` and leaves the item unapproved
  with no open request. It stays that way through no-change writes; the next
  content edit or `approvalPolicy` change that leaves it unapproved opens a new
  request.

The request is what a decider acts on. An unapproved item is left without an
open request only after a denial, and only until the next content edit or
policy change.

## Approval on a content edit

An update that changes what the item will run or publish re-resolves its
effective approval in the same transaction as the write, with the same rule as
insert: the `approvalPolicy` the update stores, then the higher-level settings
(interim: `inherit` or absent resolves by the plan rule in
[Approval policy](#approval-policy)). It records
`approvalRequired` and `approvalPolicySource` again.

**Content fields.** An update is a content edit when it changes one of these,
compared with the stored value. They are the fields the fingerprint covers:

| Field | Why it counts |
| --- | --- |
| `profile` | The profile the item runs as. |
| `rowNumber` | The item's place in the queue. Counted because the fingerprint covers it, which fails closed: a renumbered item is re-approved. |
| `data`, without the `Approved?` mirror and the result and record keys | The content values the item posts, `data.approved` (marked ready) included. The server-owned mirror is not content, and neither is a post being recorded. |
| `mediaAssetIds` | The files the item posts. |

**Bookkeeping fields.** These never make a write a content edit: `approvalPolicy`
(a change to it alone is handled in its own section below), `expectedFingerprint`
(a precondition, not stored), `id` (ignored on update), the
[thread fields](#threads) (fixed at insert) and the result and
record keys `date_promoted`, `promotion_link` and `extra["Approved by"]`
([Result and record keys](#result-and-record-keys-are-not-an-ai-apps-to-write)),
except a write that empties a `date_promoted` that was set, which puts the
item back in the queue and is a content edit. A content field omitted from the
payload keeps its stored value, so it is not a change. The same holds for a
merge through `updateContentItemFields`, judged on the merged result.

A write-back that sends the stored content unchanged is not an edit. Older
clients send the whole item on every write, and that must not reset approval.

**The outcome of a content edit.** `approved` is never set to true by an
update. The rows below are the outcomes of an edit, applied in the same
transaction as the write, and a failed write keeps neither change:

| Before the edit | The edit resolves to | `approved` after | Request after |
| --- | --- | --- | --- |
| approved | required | false | the open request, if any, is superseded; a fresh pending request opens |
| approved | not required | true (unchanged) | none opens; an open request, if any, is superseded |
| not approved, with a pending request | required | false | the pending request is superseded; a fresh pending request opens |
| not approved, with no pending request | required | false | a new pending request |
| not approved, with a pending request | not required | false (unchanged) | the pending request is superseded; a fresh pending request opens |
| not approved, with no pending request | not required | false (unchanged) | a new pending request |
| any, no content change, no policy change (a no-change write) | any | unchanged | unchanged; no request opens or closes, so a denied item stays denied |

A superseded request is closed with `status` `superseded`, `decidedAt` set to
the edit time, and no `decidedBy` and no `note`. It is final. `approveRequest`
and `denyRequest` answer `409` on it and change nothing, so an approval always
applies to the content as of the open request. A content edit that leaves the
item unapproved always opens a new request for the content it wrote, in the same
transaction, so no approval is carried over from the content it replaced. This
is the [open-request invariant](#the-open-request-invariant) at work: a
not-required edit does not approve the item, so it must ask again.

**Who.** The rule applies to every writer, a person included. An edit made by
a person with Decide Content Item Approvals is re-approved the same way, so a
person cannot edit an approved item into running without a decision.

The table below is the target model. During the interim, the only sources are
`item` and `fallback`, so the rows that name a higher level do not occur yet,
and the `fallback` row is the plan rule above: `true` only when the plan has publish
approval and the writer lacks Decide Content Item Approvals.

| Item `approvalPolicy` | Higher level sets | `approvalRequired` | `approvalPolicySource` | Insert effect |
| --- | --- | --- | --- | --- |
| `required` | `not_required` | true | `item` | `approved` false, pending request |
| `not_required` | `required` | false | `item` | `approved` true, no request |
| absent or `inherit` | `not_required` | false | the level that set it | `approved` true, no request |
| absent or `inherit` | nothing, or `inherit` only | true | `fallback` | `approved` false, pending request |
| absent or `inherit` (interim) | nothing: the plan has publish approval and the writer lacks Decide Content Item Approvals | true | `fallback` | `approved` false, pending request |
| absent or `inherit` (interim) | nothing: the plan has no publish approval, or the writer holds the key | false | `fallback` | `approved` true, no request |

The higher level in the examples stands for whichever level the hierarchy
issue places there; the table does not fix the order. The interim rows are the
`item` rows and the absent-or-`inherit` `fallback` row: an explicit value
decides with source `item`, and `inherit` or absent resolves by the plan rule
(required when the plan has publish approval and the writer lacks Decide
Content Item Approvals, not required otherwise, in which case the insert effect is `approved` true with no
request).

## Approval on an `approvalPolicy` change

A write that changes the stored `approvalPolicy` and changes no content
re-resolves the approval the same way, in the same transaction as the write.
Only a caller with Decide Content Item Approvals may make that change (any
other caller gets a `403` and nothing changes). Sending back the stored value
re-resolves nothing.

| Before the change | The change resolves to | `approved` after | Request after |
| --- | --- | --- | --- |
| approved | required | false | a pending request opens, unless one is already pending |
| approved | not required | true (unchanged) | none |
| not approved | required | false (unchanged) | the open request stays as it is; a new one opens if there is none |
| not approved | not required | false (unchanged) | the open request stays pending; a new one opens if there is none |

A change whose result is required resets an approved item, because its
approval must now be given again. That covers `not_required` to `required`, and
also `required` to `inherit` or absent when the interim plan rule resolves it
to required. A change whose result is not required never changes `approved` and
never closes a request: an unapproved item stays unapproved, and its open
request stays pending, so a decider can still decide it. An unapproved item
with no open request, after a denial for example, gets a fresh one under either
result, by the
[open-request invariant](#the-open-request-invariant). `approvalRequired` and
`approvalPolicySource` are rewritten to the new result, so they match the stored
policy.

## Approval and the client that created an item

Two typed fields carry what the hosted MCP server and the apps need to read
without parsing `data`:

| Field | Type | Meaning |
| --- | --- | --- |
| `approved` | boolean | Whether the item is approved to run. Set true by `approveRequest`, by an insert whose effective approval is not required (no person decides), or by the one-time backfill of a row written before the field shipped ([Migrating from the `Approved?` column](#migrating-from-the-approved-column)). Server-set and read-only. The client that runs the queue reads it. |
| `createdByClient` | string | OAuth client ID of the AI app that created the item. Server-set from the access token; empty or absent for an item a person created. |

**`approved` is in the entity only, never in a request body.**
`ContentItemPayload`, the body of both `insertContentItem` and
`updateContentItem`, has no `approved` property, so no client, person or AI
app, can approve an item by writing it. An insert sets `approved` from its
effective approval (see [Approval policy](#approval-policy)): false when
approval is required, true with no request when it is not. An update never
sets `approved` to true; a content edit that resolves to required sets it
back to false ([Approval on a content edit](#approval-on-a-content-edit)), and a
policy change whose resolved result is required does the same to an approved
item ([Approval on an `approvalPolicy` change](#approval-on-an-approvalpolicy-change)), and
`retractContentItem` sets it to false whatever the policy. The payloads are
closed, so a top-level `approved` in a write body answers `400`. The generated
Go and TypeScript payloads have no such field.

**A person's approval goes only through the request construct.** Inserting an
item whose effective approval is required creates a `pending`
`content_item_approval` request for it (see
[`request-contract.md`](request-contract.md)). An item whose approval is not
required opens no request and lands `approved` true, with no person deciding.
After insert, `approveRequest` is the only operation that sets the item's `approved` to true, in the same
transaction that decides the request; `denyRequest` leaves it false. Both need the Decide Content
Item Approvals key and carry no `x-mcp`, and no OAuth scope keychain carries
that key, so an AI app can never approve an item, its own or another's. The
request is never what the queue reads.

**`createdByClient` is not in the payload.** It is server-set and never changed
by an update, like `createdBy`. It is optional in the entity.

**Retrying an insert.** `insertContentItem` takes the optional `Idempotency-Key`
header ([`mcp-operation-contract.md`](mcp-operation-contract.md#idempotency-key)):
within 24 hours the same key and request hash return the first response and
insert nothing, the same key with a different hash answers `422`, and a retry
that arrives while the first request with that key is still being processed
answers `409` with the body `code` `idempotency_key_in_flight` and inserts
nothing. The in-flight claim of a request that never finished expires 24 hours
after it was taken, the same TTL as the stored response, and a retry after that
is processed as new. Which responses are stored, and what a `5xx` does to the
key, is set out in [`mcp-operation-contract.md`](mcp-operation-contract.md#idempotency-key).
The permanent `409`s of insert carry `row_number_taken` and
`thread_index_taken`, so the in-flight case is told apart by its `code`.

**The daily limit.** The daily limit is the plan's `ContentItemsPerDay`
quantity ("Content items created per day", see
[`feature-entitlement-contract.md`](feature-entitlement-contract.md)), an
entitlement of the organization's subscription plan and never a permission:
no key lifts it. The count is every create in the organization since UTC
midnight, deleted items included, whoever made them. When the quantity is
above 0, an insert once the count has reached it answers `429` with a `Retry-After` that reaches the
next midnight UTC, and inserts nothing. A plan that does not list the feature
or lists it with quantity `0` answers the plan-miss `403` instead.
`createdByClient` is provenance only
and takes no part in the count.

### Migrating from the `Approved?` column

Until now approval was the `Approved?` column inside the item's `data`, a
client-specific column that a generic construct should not read. It stays readable for
one release so the queue-running client and the desktop app move over without a flag day:

1. **Release N (this one).** Writers stop setting approval: they send neither
   `approved` nor `data["Approved?"]`, and approve through `approveRequest`
   instead. The server owns `data["Approved?"]`: on every write it replaces
   whatever the client sent there with the stored `approved`, so a
   client-written `Approved?` never approves an item and an older reader still
   sees the true value.
2. **Release N+1.** Readers read `approved` only. Servers stop mirroring into
   `data`, and the column is no longer part of the contract.

A row written before this release has no stored `approved`. Servers backfill it
once from `Approved?` (truthy values: `true`, `yes`, `1`, `x`, case-insensitive)
when the column is added, so every row carries a non-null `approved`. The
backfill is the only time `Approved?` sets `approved`.

## Consumers

- **layer5io/meshery-cloud** must keep the columns it has (`approved` boolean
  not null default false, `created_by_client` text, `media_asset_ids` uuid[],
  `approval_policy` text nullable with a check constraint that admits only
  `required` and `not_required`, null meaning inherit and a written `inherit`
  stored as null, `approval_required` boolean nullable, and
  `approval_policy_source` text nullable with a check constraint that admits
  only `item`, `workspace`, `profile`, `organization`, `platform` and
  `fallback`, null on rows inserted before those fields shipped), `superseded`
  in the request status check constraint, and add `retracted_at` timestamptz,
  `retracted_by` uuid, `retracted_by_client` text and `retraction_reason`
  text, all nullable, and the thread columns `thread_id` uuid, `reply_to_id`
  uuid and `thread_index` integer, all nullable (a unique index on
  `thread_id, thread_index` over live rows backs `thread_index_taken`). It
  needs no rules column. It must also enforce the insert and update rules
  above:
  - Decode every write body strictly (an undeclared field, `rulesOfEngagement`
    included, answers `400`), validate the [thread fields](#threads) on insert
    and refuse a changed one on update, provide the operator switch that
    withholds threaded items from `listContentItems`, `getContentItem`, the
    Blowhorn desktop activity `posts` view and `counts.posts` (see
    [Turning threads on and off](#threads)), validate each changed
    `data` key against `ContentItemData` and a changed `profile` against the
    organization's live profiles.
  - Normalize stored `data` once, as in
    [Stored items match on read](#the-data-blob), so every item it serves
    matches `ContentItemData`.
  - Refuse an AI app's write that sets or changes `date_promoted`,
    `promotion_link` or `extra["Approved by"]`, and stop treating a write
    whose only changes are those keys as a content edit (the posting client's
    write-back must not reset approval or open a request), except one that
    empties a set `date_promoted`.
  - Serve `updateContentItemFields` (merge, required `expectedFingerprint`,
    Edit Content Item) and `retractContentItem` (Retract Content Item), and
    regenerate the hosted tool catalog for both.
  - Never take `approved` from a request body; open the item's pending
    `content_item_approval` request on insert only when the effective
    approval is required, and set `approved` true with no request when it is
    not; resolve `approvalPolicy` at insert, at each content edit and at each
    change to the stored policy, and write `approval_required` and
    `approval_policy_source` at those times; on a content edit, supersede the
    item's open request, if any, and open a fresh pending one when the item is
    left unapproved (for not required as well as required); on a content edit
    that resolves to required, also reset `approved` to false; on a policy
    change that resolves to required, reset an approved item to false and open
    a pending request unless one is already pending, and open one for any
    unapproved item with none open, under either result (the
    [open-request invariant](#the-open-request-invariant)); on a retraction,
    apply the five steps of [Retract](#retract) in one transaction; on a
    delete, close the item's open request as `superseded` in the delete
    transaction; never set `approved` on an update; refuse with a 403 an
    `approvalPolicy` change from a caller without Decide Content Item
    Approvals (`required` or `not_required` on insert; on update, a value
    different from the stored one, with absent and `inherit` as one value);
    own `data["Approved?"]` while it is mirrored; and answer `409` with `code`
    `idempotency_key_in_flight` to an `Idempotency-Key` still in flight.
- **The posting client** vendors the release, reads `data` by
  `ContentItemData`, sends the thread fields on a reply or a split thread and
  drops `rulesOfEngagement` from its `ContentItemPayload`
  projection, and may use `updateContentItemFields` for its result write-back.

## Activity Preview shapes

The Activity Preview shows what an unsaved content item will look like on
each destination it goes to. Its shapes are components of this construct
(`ContentItemPreview`, `ContentItemLinkPreview` and their supporting
components in `api.yml`), not a new construct. They are API shapes computed
per dialog session and never stored, so they add no table, no column and no
endpoint here.

- `ContentItemPreview` is the Rendition of a content item for one
  destination (one platform, one surface `post`, `reply` or `engagement`,
  and one desk): the text `segments` after the posting module's own split,
  the `title`, the `foldOffset`, the `textLimit`, the `media`, and the
  `linkCard` (whether a card appears and the fields it carries). A reply or
  engagement Rendition names its `target`, and an engagement names its
  `engagementAction`; the schema leaves both optional, and the engine fills
  them for those surfaces. Every object here is closed
  (`additionalProperties: false`). An optional field may be absent or, where
  it is declared `nullable`, `null`.
  `ContentItemPreviewResponse` carries one Rendition per destination.
- `media.items` (`ContentItemPreviewMediaItem`) lists up to 20 files in
  posting order. Each has a `kind` (`image`, `video` or `unknown`), and an
  `assetId` when it comes from `mediaAssetIds` or a `url` when it comes from
  `image_url`, `video_url` or `gdrive_link`. `media.kind` and `media.url`
  describe the first file; `media.kind` is `none` when there is none. In both
  `kind` fields, `unknown` means media is present but its type was not
  determined offline (for example an uploaded asset id or a Google Drive link
  with no type hint).
- `foldOffset` and `textLimit` are counted in Unicode code points (scalar
  values, as Rust `chars`), and an offset falls on a code point boundary. A
  JavaScript consumer counts with `Array.from(text)`, not with the UTF-16
  code units of `String.prototype.slice` or `length`.
- `ContentItemLinkPreview` is the unfurl result of one link in the item: the
  URL, title, description, domain, site name, card type, probed image
  (`ContentItemLinkImage`), fallbacks used, issues
  (`ContentItemPreviewIssue`), and optionally the card as each platform
  resolves it (`ContentItemResolvedCard`).
