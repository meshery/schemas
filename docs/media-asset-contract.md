# Media asset contract

`schemas/constructs/v1beta3/media_asset` holds image and video files that an
organization uploads, or picks from Google Drive, so a content item can post
a file with no link. A
content item refers to an asset by its `id` and never by a URL: content
items list their assets in `mediaAssetIds`. A download
URL is minted only when the file is about to be used, and it is never stored.

## Upload flow

1. `createMediaAsset` (`POST /api/media-assets`) takes `MediaAssetPayload`:
   `contentType`, `bytes`, `sha256`, `locationStripped` and `backend`, plus
   optional `name`, `connectionId`, `retainUntil` and `contentItemId` (with
   `gdrive`, the file is stored in `Blowhorn/activity/<contentItemId>/media/`
   in the person's My Drive; omitted, in `Blowhorn/drafts/`; `400` with
   `r2`). `connectionId` is
   optional for `gdrive`: omitted, the server uses the caller's single live
   Google Drive connection in the session organization (`404` when there is
   none, `400` asking for `connectionId` when there is more than one). With
   `r2`, a `connectionId` answers `400`. It answers `201` with
   `MediaAssetUpload`, which holds the new `pending` asset and an `upload`
   `MediaAssetTransfer` (`method` `PUT`, `url`, `headers`, `expiresAt`).
2. The client sends the bytes to `upload.url` in one request, carrying exactly
   `upload.headers`, before `upload.expiresAt`.
3. `completeMediaAsset` (`POST /api/media-assets/{mediaAssetId}/complete`)
   checks the stored bytes against the declaration: the size must equal
   `bytes`, the type sniffed from the bytes must equal `contentType`, and the
   SHA-256 must equal `sha256`. If they match, the asset becomes `ready`. If
   the size, type or checksum does not match, the asset becomes `rejected`
   with a `rejectionReason` (`size`, `type` or `checksum`), its bytes are
   removed, and the call answers `409`. Completing a `pending` asset whose
   bytes are not stored yet also answers `409`, but the asset stays `pending`
   and nothing is removed: the client retries after the upload finishes, so a
   completion can never destroy an upload that is still in progress.
   `missing` stays in `MediaAssetRejectionReason` for compatibility; it is
   recorded only when an upload that had been stored is gone at completion.
   Completing a `ready` asset again answers it unchanged, so a retried
   completion is safe.
4. `getMediaAssetDownload` (`GET /api/media-assets/{mediaAssetId}/download`)
   answers a fresh `MediaAssetTransfer` (`method` `GET`) each time the file is
   needed, with `Cache-Control: no-store`. The reader checks the downloaded
   bytes against `bytes` and `sha256` before using them.

The server derives `kind` (`image` or `video`) from `contentType`. Nothing is
deduplicated by `sha256`: every create is a new asset.

## Where a Drive asset lives

Every `gdrive` asset is a copy Blowhorn owns, in the My Drive of the person
who owns the Drive connection, so the media stays retrievable whatever
happens to the original:

```text
Blowhorn/
  drafts/                           copies no content item names yet
  activity/<content item id>/
    media/                          the files the item posts
    diagnostics/                    proof and debug output (reserved)
```

- `Blowhorn/drafts/` holds a copy made while the post is a draft: a create
  or an import with no `contentItemId` (a copy always names its
  destination item). A content item write
  (`insertContentItem`, `updateContentItem`, `updateContentItemFields`) that
  names the asset in `mediaAssetIds` files it under
  `Blowhorn/activity/<item id>/media/`, and the asset's `contentItemId` then
  names the item. A create, import or copy that carries `contentItemId`
  puts the file there at once.
- An asset already filed under another item is refused by name (`400`):
  one asset belongs to one activity. `copyMediaAsset`
  (`POST /api/media-assets/{mediaAssetId}/copy`, `MediaAssetCopyPayload`
  with `contentItemId`) is the way to give another activity of the same
  order its own copy: a server-side Drive copy of a `ready` `gdrive` asset
  into that item's media folder, answering `201` with the new `ready` asset
  (`400` for an `r2` source or an item that is not live, `404`, `409` for a
  source that is not `ready` or whose Drive file is gone, `502` when Google
  cannot copy). The copy is made through the source asset's Google Drive
  connection into that person's My Drive: `404` when that connection is not
  the caller's own live one, a deleted connection included. It takes the Create
  Content Item key and is not a tool.
- `Blowhorn/activity/<item id>/diagnostics/` is reserved for proof of posting
  and debug output. No operation here writes to it, and no removal, expiry
  or delete ever touches it.
- A different version of the same media is a new asset (a new import, upload
  or copy) that replaces the old one in `mediaAssetIds`; the dropped asset
  is deleted at once when the caller holds Delete Content Item, and otherwise
  (an Edit-only member, or a hosted tool: no scope carries Delete) it is
  unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses
  `defaultRetentionDays` after it stopped being named. No versions are kept.
  An asset is removed by a drop or by a post under `rightAfter` only when no other unposted, unretracted item of the
  organization still names it: an `r2` asset (never filed) can be named by
  every item of an order, and none loses media another still has to post.

## Importing a Drive file

A person can make a ready asset from a file already in their Google Drive,
so the post needs no link and nothing is uploaded again. The backend stays
`gdrive` and the Drive connection keeps its `drive.file` scope, which reaches
only files the person picked (or the provider created). Three operations make
the picker flow, all under the Create Content Item key:

1. `createMediaAssetPickerSession` (`POST /api/media-assets/picker-sessions`,
   `MediaAssetPickerSessionPayload`) starts a session through the caller's
   Google Drive connection (`connectionId` as for a create) and answers a
   `MediaAssetPickerSession`. Optional `fileIds` make the Picker open on those
   Drive files (Google's `DocsView.setFileIds`), so a link to a private file
   needs one click on that file; the pick is not limited to them. Its
   `pickerUrl` is the provider's own Picker page; the desktop app opens it in
   the system browser. `includeSharedDrives`
   defaults to `true`, so the person can pick from shared drives as well as My
   Drive; `false` limits the Picker to My Drive.
2. The person picks files on that page. The app reads the session with
   `getMediaAssetPickerSession` (`GET
   /api/media-assets/picker-sessions/{pickerSessionId}`) until its `status`
   leaves `pending`: `picked` carries the files in `pickedFiles` (`driveFileId`,
   `name`, `contentType`), `canceled` means the person closed the page, and
   `expired` means `expiresAt` passed. A session is the caller's own; anyone
   else, and an unknown id, receives `404`.
3. `importMediaAsset` (`POST /api/media-assets/import`,
   `MediaAssetImportPayload`: `driveFileId`, optional `pickerSessionId`,
   `connectionId`, `contentItemId` and `retainUntil`) answers `201` with a
   `ready` `MediaAsset`. The server reads the file through the session's connection
   (with no session, the caller's: see below),
   checks the type against `MediaAssetQuota.contentTypes` and the size against
   the per-kind limit, and copies it into the person's My Drive under
   `Blowhorn/activity/<contentItemId>/media/` (`Blowhorn/drafts/` when
   `contentItemId` is omitted), even when the picked file is already in that
   Drive. `contentType`, `bytes`, `sha256` and `name` are
   server-derived (a Drive name longer than 255 characters is shortened to 255,
   keeping its extension, so every pickable file imports), `externalId` is the Drive file id of the copy and
   `locationStripped` is `false`, because the bytes are copied as they are.

Rules the import enforces:

- With a `pickerSessionId`, `driveFileId` must be one of the session's
  `pickedFiles` and the session `picked`; otherwise `400` (not picked) or
  `409` (session not `picked`).
- With no `pickerSessionId` the server reads the file through the caller's
  Google Drive connection (`connectionId`, or the single live one) when that
  connection can already read it: no pick is needed for a file the person
  picked earlier or Blowhorn created. A file it cannot read or copy is refused
  with `422` and a `MediaAssetImportRefusal`, whose `code` names the reason:
  `notShared` (the file is not shared with Blowhorn: open the Picker on it
  with `createMediaAssetPickerSession` and its `fileIds`), `copyDisabled` (the
  file's owner turned off copying for readers) or `notMedia` (not an image or
  a video: a folder, a Google Docs file, a PDF). A session import that meets
  one of them answers the same `422`.
- An image or video of a type the provider does not accept, and a file over
  its kind's limit, answer `400`. A storage limit answers
  `409`, as a create does. A Drive read that fails answers `502`.
- Every import is a new asset; nothing is deduplicated. An import never holds
  a `pending` asset, so the member's pending limit does not apply.
- **The copy is what posts.** The asset names the provider's own copy in
  `Blowhorn/activity/<contentItemId>/media/` (or `Blowhorn/drafts/`), kept
  like an uploaded `gdrive` file,
  so an edit, move or removal of the picked file never changes it. That
  guarantees the media stays retrievable while a post is drafted and
  previewed. A different version supplied later is a new import: a new copy and
  a new asset, and no versions are kept.
- A `contentItemId` that does not name a live content item of the session
  organization answers `400` on the import, `copyMediaAsset` and
  `createMediaAsset`, the check `mediaAssetIds` gets, and no folder is made
  for it.
- `createMediaAsset` takes the same optional `contentItemId` (`400` with
  `r2`), so a dropped file lands in the same folder as an imported one.
- The contract never asks a reader to remove location metadata: the bytes
  are posted as the person supplied them.
- The session carries no Google token. `pickerUrl` is a secret for its
  lifetime: never log it or put it in a content item.

None of these operations (nor `copyMediaAsset`) is a hosted MCP tool. The
pick happens on a browser page only a person can use, and the import reads a file out of that
person's Drive on a pick an AI app cannot make, so they carry no `x-mcp`.

## Backends and credentials

| `backend` | Bytes live in | Upload URL | Download URL |
| --- | --- | --- | --- |
| `r2` | The provider's private object storage | A signed `PUT` for that one object | A signed `GET` for that one object |
| `gdrive` | The uploading or picking person's My Drive, through their Google Drive connection (`connectionId`) | A Drive resumable-upload session for that one file | A signed `getMediaAssetContent` URL on the provider, which relays the bytes from Drive |

- No request or response carries a storage credential, an access token, a
  bucket name or an object key. The `r2` object location is derived by the
  server and is never on the wire. `externalId` (the Drive file ID) is set
  only for `gdrive`, where the file is in the person's own My Drive: an
  import copies a picked file there, even one picked from a shared drive.
- A transfer URL is the only grant. It covers one transfer of one file and
  lapses at its `expiresAt`. Treat it as a secret: never store it, log it or
  put it in a content item. `MediaAssetTransfer.headers` never contains an
  authorization header.
- `getMediaAssetContent` (`GET /api/media-assets/{mediaAssetId}/content`)
  takes no session (`security: []`). Its required `expires` and `signature`
  query parameters are the whole grant, so no Google token leaves the
  provider. A bad or lapsed signature answers `403`, and a Drive file that is
  gone or whose grant was revoked answers `502`.
- Neither backend is a default. `backend` is required on create, and
  `MediaAssetQuota.backends` is the only statement of which backends a
  provider serves: the client reads it and picks one. A create that names any
  other backend answers `400`. A provider may serve only one (for example
  `backends: [gdrive]`); `r2` stays a valid value for a provider that serves
  it.

## Limits

`getMediaAssetQuota` (`GET /api/media-assets/quota`) publishes the limits
that the create and update operations enforce. A client reads it before
uploading, so it can refuse a file by name instead of meeting a `400`:

- `contentTypes`: the accepted subset of the closed allowlist (`image/png`,
  `image/jpeg`, `image/gif`, `image/webp`, `image/heic`, `video/mp4`,
  `video/quicktime`, `video/webm`).
- `maxImageBytes` and `maxVideoBytes`: the per-kind size limits. The schema
  also caps `bytes` at 5 GiB, the limit of a single `PUT`.
- `uploadWindowSeconds`, `defaultRetentionDays` and `maxRetentionDays`.
- `bytesLimit`: the organization's storage limit, or `null` for none. A create
  that would take the organization past it answers `409`.
- `bytesUsed`: `null` when it could not be measured. Present that as unknown,
  never as 0.
- `driveConnections`: the caller's own live Google Drive connections in the
  session organization (`id` and `name`), empty when none. It is server-set,
  and lets a client that holds only the content scopes pick a `connectionId`
  without `connections:read`.
- A per-member limit: a member may hold at most the plan's
  `PendingMediaUploadsPerMember` quantity ("Pending media uploads per member",
  see [`feature-entitlement-contract.md`](feature-entitlement-contract.md)) of
  `pending` assets in the organization. It is a plan entitlement, never a
  permission: no key lifts it. The server counts the member's live `pending`
  assets whichever caller started them, a person in the app or an OAuth client
  acting for them. When the quantity is above 0, a create once the count has
  reached it answers `429` (`MeshkitError429`); a plan that does not list the
  feature or lists it with quantity `0` answers the plan-miss `403` instead.

Per-platform limits (for example a platform's own image size limit) are the
posting client's to check before posting. They are not part of this
construct.

## Lifecycle

| Status | Meaning | `expiresAt` |
| --- | --- | --- |
| `pending` | Created, waiting for its upload and completion | End of the upload window |
| `ready` | Stored bytes matched the declaration, or the asset was imported or copied from a Drive file | See "Expiry and removal" below; `null` when it never expires |
| `rejected` | Stored bytes did not match (`rejectionReason`) | Unchanged |
| `expired` | `expiresAt` passed | - |

- Expiry is evaluated when the asset is read, so an asset never reads
  `pending` or `ready` past its `expiresAt`. The server removes the stored
  bytes of an expired `r2` asset and moves an expired `gdrive` copy to Drive
  trash. The person's original is never touched.
- `updateMediaAsset` (`PUT`, `MediaAssetUpdatePayload`) changes only
  `retainUntil`, for example when the post that uses the asset is
  rescheduled. On an asset no item ever named it can shorten retention as well as extend
  it, which is why it is not a hosted MCP tool; on one an item named and
  released it can only lengthen the stay past `defaultRetentionDays`. While an unposted, unretracted content item names
  the asset it is recorded and moves nothing. A
  `retainUntil` that is in the past, or more than `maxRetentionDays` from
  now, answers `400`. Updating a `rejected` or `expired` asset answers `409`.
- `deleteMediaAsset` answers `204` and the asset answers `404` from then on.
  The bytes of an `r2` asset are removed. Blowhorn's copy of a `gdrive` asset
  moves to the Drive trash of the connection owner; the original it was made
  from is never touched. Delete does not check whether a content item still
  refers to the asset. Such a content item is refused by name when it posts.

### Expiry and removal

`expiresAt` is `null` when the asset never expires. By state of the asset:

| State | `expiresAt` |
| --- | --- |
| Named by an unposted, unretracted content item | `null`: it does not expire before the post, however long the draft takes (`retainUntil` is recorded but moves nothing) |
| The item is written back as posted, setting `rightAfter` | The asset is deleted, unless another unposted, unretracted item still names it (then it keeps the state of that item) |
| The item is written back as posted, setting `after30Days` | Posting time plus 30 days, unless another unposted, unretracted item still names it (then it keeps the state of that item) |
| The item is written back as posted, setting `never` | `null` |
| In `Blowhorn/drafts/` and never named by an item | `retainUntil` when set, otherwise `completedAt` plus `defaultRetentionDays` |
| Named by an item that was then unfiled, or whose item was retracted, and no unposted item names it now | The later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`: a `retainUntil` that passed while an item named the asset never expires it at once on unfiling |
| Dropped from an item's `mediaAssetIds` by a caller who holds Delete Content Item | Deleted at once: no versions, unless another unposted, unretracted item still names it |
| Dropped by any other caller | Unfiled (`contentItemId` cleared, copy moved back to `Blowhorn/drafts/`), then the same later-of clock as an unfiled asset (`defaultRetentionDays` after it stopped being named, or `retainUntil` when later) |

A soft-deleted content item still names its assets: they never expire and count against the organization's storage limit until the item is retracted or its `mediaAssetIds` drop them.

An item is written back as posted when the posting client records
`date_promoted` and `promotion_link` on it. A change to the setting applies to
items posted afterwards. Removal covers `media/` only; `diagnostics/` is
never removed.

### Organization media setting

`getMediaAssetSettings` (`GET /api/media-assets/settings`) and
`updateMediaAssetSettings` (`PUT`, `MediaAssetSettingsPayload`) read and set
`removeMediaAfterPosting`: `rightAfter`, `after30Days` or `never`. An
organization that never set it reads `after30Days`. The read takes View
Content Items; the update takes Edit Content Item and requires an organization
admin (`403` otherwise), because `rightAfter` deletes files. Neither is a
hosted MCP tool: the update can delete files (Rule 48).

## Privacy

`locationStripped` records whether the client removed location metadata
(EXIF and XMP GPS, maker notes, device serial numbers) before hashing and
uploading. For an upload, stripping happens on the client, so a stripped
upload never carries raw location into storage. The server records the
value as sent and does not inspect the bytes. `false` means the bytes may
still show where they were captured, for example a video whose location
the client could not remove. An imported Drive file is copied as it is,
so its asset always has `locationStripped` `false`. Whether a file carries
location is the person's choice: no reader is required to remove it.

## Organization scope and authorization

- Every operation except `getMediaAssetContent` acts only in the session
  organization, and only for a live member of it. Another organization's
  asset, and a caller who is not a member, both get the same `404`.
- Media assets are the files of content items, so they reuse the Content
  Items keys. View Content Items covers list, get, the quota, downloads and
  reading the settings. Create Content Item covers create, complete, import,
  copy and the Picker session. Edit Content Item covers update and, for an
  organization admin, the settings update, and Delete Content Item covers
  delete.
- A `connectionId` that is not the caller's own live Google Drive connection
  in the session organization answers `404`, as does a `gdrive` create with no
  `connectionId` when the caller has none. A storage provider that cannot
  start the upload answers `502`.
- `createdByClient` is the OAuth client ID of the AI app that created the
  asset. It is provenance only: it takes no part in the pending limit. It is
  server-set from the access token, read-only, absent from
  `MediaAssetPayload`, empty on an asset a person created, and mirrors
  `ContentItem.createdByClient`.
- Every operation declares `429` (`MeshkitError429`), as the other posting-client route families do.

## Hosted MCP tools

Five operations are tools of the hosted MCP server, so a third-party OAuth
client can upload a file that a content item then posts through its
`mediaAssetIds` (see [mcp-operation-contract.md](mcp-operation-contract.md)).
Every operation but `getMediaAssetContent` also takes the optional
`X-Current-Orgid` header, and answers `409` with the organization selection
body when no organization was named and several qualify.

| Tool | Scope | Key |
| --- | --- | --- |
| `listMediaAssets` | `content:read` | View Content Items |
| `getMediaAsset` | `content:read` | View Content Items |
| `getMediaAssetQuota` | `content:read` | View Content Items |
| `createMediaAsset` | `content:write` | Create Content Item |
| `completeMediaAsset` | `content:write` | Create Content Item |

The flow a tool client follows: read `getMediaAssetQuota` and pick a backend
from `backends`; call `createMediaAsset` (for `gdrive`, omit `connectionId` to
use the caller's single live Google Drive connection, or pass one `id` from the
quota's `driveConnections` when there are several, so no `connections:read` is
needed; send `locationStripped` `false` unless the client removed location
metadata before hashing); send the bytes in one request using `upload.method` to
`upload.url` with exactly `upload.headers` before `upload.expiresAt`; call
`completeMediaAsset` (`ready`; `rejected` with a `rejectionReason` and a `409`
on a size, type or checksum mismatch; a `409` that leaves the asset `pending`
when the bytes are not stored yet, so retry; completing a `ready` asset is
idempotent); then put the asset id in the `mediaAssetIds` of `insertContentItem`
or `updateContentItem`, which answer `400` for an asset that is not `ready`
(see "Content items reference only `ready` assets" below).
A member who holds as many `pending` assets as the plan's positive quantity allows gets `429` on create; a plan that does not list the feature or lists it with quantity `0` gets the plan-miss `403` with `planRequirement`.

Ten operations are not tools (the three Drive import operations, `copyMediaAsset`, the two settings operations, and these four):

- `deleteMediaAsset`: the hosted server exposes no delete tool (Rule 48). It
  declares `409` for the organization selection.
- `updateMediaAsset`: it can shorten retention, which expires a `ready` asset
  and removes its `r2` bytes, so it is a de facto delete and has no `x-mcp`.
- `getMediaAssetDownload`: it mints a download grant for the reader that posts
  the file, which is the posting client that runs the post, not an AI app. A tool that
  answered it would hand the app a bearer URL for the bytes.
- `getMediaAssetContent`: the signed relay takes no session; the signature is
  the whole grant, so it has no scope and no organization header.

**`upload.url` is a secret.** It is a one-file bearer grant, so a tool client
never stores, logs, shows or posts it, and the `createMediaAsset` tool
description says so. The scopes add no key: Create Content Item, Edit Content
Item and View Content Items are already in the Content Edit and Content View
keychains, and no scope carries Delete Content Item. `content:write` now says
in its description that it covers uploading files to the person's connected
Google Drive; a separate scope was rejected because it would carry the same
Create Content Item key and so narrow nothing.

## Content items reference only `ready` assets

A content item write (`insertContentItem`, `updateContentItem`, or any other
writer) whose `mediaAssetIds` names an asset that is not a live `ready` asset
of the session organization answers `400`. The check covers only the ids a
write adds, never ids the item already listed, so an item that still lists an
asset that has since expired or been removed (a posted item after its 30 days,
for example) stays editable by clients that send the whole item back. A `ready` asset's bytes never
change, so an approver always reviews media whose bytes are final. See
[content-item-contract.md](content-item-contract.md).

The operation, schema and hosted-tool rules above are pinned by
`validation/media_asset_contract_test.go`.
