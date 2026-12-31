/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MediaAssetSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "MediaAsset",
    "description": "OpenAPI schema for media assets - image and video files an organization\nuploads, or picks from Google Drive, so content items can post them\nwithout a link. A content item\nrefers to an asset by its ID; a download URL is minted only when the\nfile is about to be used and is never stored.\nUpload flow: `createMediaAsset` records the declared size, type and\nSHA-256 and answers a short-lived upload URL; the client sends the file\nto that URL with one `PUT`; `completeMediaAsset` checks the stored bytes\nagainst the declaration and makes the asset `ready` (or `rejected`).\n`getMediaAssetDownload` then answers a short-lived download URL each\ntime the file is needed.\nDrive import: `createMediaAssetPickerSession` and\n`getMediaAssetPickerSession` run Google Picker, and `importMediaAsset`\ncopies a picked file into the person's My Drive and answers a `ready`\nasset with no upload; with no Picker session it imports a Drive file the\nconnection can already read, or refuses it by name.\nEvery Google Drive asset is a copy Blowhorn owns in the Drive\nconnection owner's My Drive: `Blowhorn/drafts/` while no content item\nnames it, `Blowhorn/activity/<content item id>/media/` once one does\n(at once when the create, import or copy names it).\n`copyMediaAsset` makes a further copy for another activity of the same\norder. The person's original is never touched. An organization setting\n(`getMediaAssetSettings`, `updateMediaAssetSettings`) says when the\ncopies are removed after the post: right after, 30 days after, or never.\nStorage: `backend` `r2` stores the bytes in the provider's own private\nobject storage; `gdrive` stores them in the uploading person's Google\nDrive, through their Google Drive connection. The quota names the\nbackends a provider serves, and a create names one of them: neither\nis a default. No request or response carries a storage\ncredential, an access token, a bucket name or an object key: an upload\nor download URL is the only grant, it covers one transfer of one file,\nand it lapses at its `expiresAt`.\nOrganization scope: every operation but `getMediaAssetContent` acts only\nin the organization the session resolved to (X-Current-Orgid, then the\nuser's selected organization), and only when the caller is a live member\nof it. An id that does not name a live media asset of the organization,\nand a caller who is not a live member of it, receive the same 404, so\nthe existence of another organization's assets is never disclosed.\nAuthorization: media assets are the files of content items, so they take\nthe Content Items keys in the session organization: View Content Items\nfor the reads, the quota and downloads, Create Content Item to create,\ncomplete, import and copy an asset and to run a Picker session, Edit\nContent Item to change its retention, and Delete Content Item to\ndelete it. `getMediaAssetSettings` takes View Content Items and\n`updateMediaAssetSettings` takes Edit Content Item and an organization\nadmin. A content item write that drops an asset from `mediaAssetIds`\ndeletes it at once only for a caller who holds Delete Content Item (so\nnever through a hosted tool); for any other caller the asset is\nunfiled, its copy returning to `Blowhorn/drafts/`, and lapses. A caller without the key receives a 403 before any row is\nread.\n",
    "version": "v1beta3",
    "contact": {
      "name": "Meshery Maintainers",
      "email": "maintainers@meshery.io",
      "url": "https://meshery.io"
    },
    "license": {
      "name": "Apache 2.0",
      "url": "https://www.apache.org/licenses/LICENSE-2.0.html"
    }
  },
  "security": [
    {
      "jwt": []
    }
  ],
  "tags": [
    {
      "name": "mediaAssets",
      "description": "Operations related to media assets."
    }
  ],
  "paths": {
    "/api/media-assets": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "List media assets",
        "operationId": "listMediaAssets",
        "x-mcp": {
          "expose": true,
          "title": "List media assets",
          "scope": "content:read",
          "description": "Read-only. Returns a paginated list of the live media assets (uploaded image and video files) in the organization of the authenticated session, newest first unless `order` names another column (`createdAt`, `expiresAt`, `bytes`). `search` matches `name`, case-insensitively; `status` filters by `pending`, `ready`, `rejected` or `expired`. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Returns a paginated list of the live media assets in the\norganization of the authenticated session, newest first unless\n`order` names another column (`createdAt`, `expiresAt`, `bytes`).\n`search` matches `name`, case-insensitively. Deleted assets are\nnever listed; `expired` and `rejected` assets are listed until they\nare deleted.\n",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Get responses by page",
            "schema": {
              "type": "integer",
              "minimum": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page.",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "search",
            "in": "query",
            "description": "Get responses that match search param value",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "order",
            "in": "query",
            "description": "Get ordered responses",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Filter by status, evaluated at read time (a `ready` asset past `expiresAt` matches `expired`).",
            "schema": {
              "type": "string",
              "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
              "enum": [
                "pending",
                "ready",
                "rejected",
                "expired"
              ],
              "x-enum-varnames": [
                "MediaAssetStatusPending",
                "MediaAssetStatusReady",
                "MediaAssetStatusRejected",
                "MediaAssetStatusExpired"
              ]
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of media assets.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0
                    },
                    "mediaAssets": {
                      "type": "array",
                      "items": {
                        "x-go-type": "MediaAsset",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Media Asset Schema",
                        "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "backend",
                          "kind",
                          "contentType",
                          "bytes",
                          "sha256",
                          "locationStripped",
                          "status",
                          "expiresAt",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
                            },
                            "x-order": 1,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "organizationId": {
                            "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 2,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdBy": {
                            "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                            "x-go-name": "CreatedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by",
                              "json": "createdBy,omitempty"
                            },
                            "x-order": 3,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "backend": {
                            "description": "Where the bytes are stored (`r2` or `gdrive`).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "backend"
                            },
                            "x-order": 4,
                            "type": "string",
                            "enum": [
                              "r2",
                              "gdrive"
                            ],
                            "x-enum-varnames": [
                              "MediaAssetBackendR2",
                              "MediaAssetBackendGdrive"
                            ]
                          },
                          "connectionId": {
                            "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                            "x-go-name": "ConnectionID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "connection_id",
                              "json": "connectionId,omitempty"
                            },
                            "x-order": 5,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "externalId": {
                            "type": "string",
                            "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                            "x-id-format": "external",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[A-Za-z0-9_-]+$",
                            "x-oapi-codegen-extra-tags": {
                              "db": "external_id",
                              "json": "externalId,omitempty"
                            },
                            "x-order": 6
                          },
                          "kind": {
                            "description": "Image or video, derived by the server from `contentType`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 7,
                            "type": "string",
                            "enum": [
                              "image",
                              "video"
                            ],
                            "x-enum-varnames": [
                              "MediaAssetKindImage",
                              "MediaAssetKindVideo"
                            ]
                          },
                          "contentType": {
                            "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_type"
                            },
                            "x-order": 8,
                            "type": "string",
                            "enum": [
                              "image/png",
                              "image/jpeg",
                              "image/gif",
                              "image/webp",
                              "image/heic",
                              "video/mp4",
                              "video/quicktime",
                              "video/webm"
                            ],
                            "x-enum-varnames": [
                              "MediaAssetContentTypeImagePng",
                              "MediaAssetContentTypeImageJpeg",
                              "MediaAssetContentTypeImageGif",
                              "MediaAssetContentTypeImageWebp",
                              "MediaAssetContentTypeImageHeic",
                              "MediaAssetContentTypeVideoMp4",
                              "MediaAssetContentTypeVideoQuicktime",
                              "MediaAssetContentTypeVideoWebm"
                            ]
                          },
                          "bytes": {
                            "type": "integer",
                            "format": "int64",
                            "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                            "minimum": 1,
                            "maximum": 5368709120,
                            "x-oapi-codegen-extra-tags": {
                              "db": "bytes"
                            },
                            "x-order": 9
                          },
                          "sha256": {
                            "type": "string",
                            "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                            "minLength": 64,
                            "maxLength": 64,
                            "pattern": "^[0-9a-f]{64}$",
                            "x-oapi-codegen-extra-tags": {
                              "db": "sha256"
                            },
                            "x-order": 10
                          },
                          "name": {
                            "type": "string",
                            "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name",
                              "json": "name,omitempty"
                            },
                            "x-order": 11
                          },
                          "locationStripped": {
                            "type": "boolean",
                            "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "location_stripped"
                            },
                            "x-order": 12
                          },
                          "status": {
                            "type": "string",
                            "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                            "enum": [
                              "pending",
                              "ready",
                              "rejected",
                              "expired"
                            ],
                            "x-enum-varnames": [
                              "MediaAssetStatusPending",
                              "MediaAssetStatusReady",
                              "MediaAssetStatusRejected",
                              "MediaAssetStatusExpired"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "x-order": 13
                          },
                          "rejectionReason": {
                            "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "rejection_reason",
                              "json": "rejectionReason,omitempty"
                            },
                            "x-order": 14,
                            "type": "string",
                            "enum": [
                              "missing",
                              "size",
                              "type",
                              "checksum"
                            ],
                            "x-enum-varnames": [
                              "MediaAssetRejectionReasonMissing",
                              "MediaAssetRejectionReasonSize",
                              "MediaAssetRejectionReasonType",
                              "MediaAssetRejectionReasonChecksum"
                            ]
                          },
                          "retainUntil": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "retain_until"
                            },
                            "x-order": 15
                          },
                          "completedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "completed_at"
                            },
                            "x-order": 16
                          },
                          "expiresAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "expires_at"
                            },
                            "x-order": 17
                          },
                          "createdAt": {
                            "description": "Timestamp of media asset creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 18,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of last media asset modification.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 19,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-order": 20
                          },
                          "createdByClient": {
                            "type": "string",
                            "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by_client",
                              "json": "createdByClient,omitempty"
                            },
                            "x-order": 21
                          },
                          "contentItemId": {
                            "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                            "x-go-name": "ContentItemID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_item_id",
                              "json": "contentItemId,omitempty"
                            },
                            "x-order": 22,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          }
                        }
                      },
                      "description": "Media assets included on this page of results."
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Create a media asset and its upload URL",
        "operationId": "createMediaAsset",
        "x-mcp": {
          "expose": true,
          "title": "Create a media asset and get its one-file upload URL",
          "scope": "content:write",
          "description": "Starts the upload of an image or video file so a content item can post it. Read `getMediaAssetQuota` first and pick a backend from its `backends`; send `backend`, `contentType`, `bytes` and the file's `sha256`, and send `locationStripped` `false` unless you removed location metadata before hashing. For `gdrive`, omit `connectionId` to use the caller's single live Google Drive connection, or pass one id from the quota's `driveConnections` when there are several; send `contentItemId` for its item; pass neither with `r2`. The answer carries an `upload` object. Send the file's bytes in one request, using `upload.method` to `upload.url` with exactly `upload.headers`, before `upload.expiresAt`. `upload.url` is a secret that grants one file transfer: never store, log, show or post it. Then call `completeMediaAsset` with the asset id. When the asset is `ready`, reference its id in the `mediaAssetIds` of `insertContentItem` or `updateContentItem`, which answer 400 for an asset that is not `ready`. A create that is never completed lapses when the upload window ends, and a member may hold only as many `pending` assets in the organization as their plan allows (the Pending media uploads per member quantity), whoever started them. A 400 means the type, size, backend, `connectionId`, `contentItemId` or `retainUntil` is not accepted, or `gdrive` was named with no `connectionId` while several Google Drive connections exist; a 404 means no live Google Drive connection, or a `connectionId` that is not the caller's own; a 409 means the organization is past its storage limit or no organization was named and several qualify (repeat with one of `choices[].id` as the `organizationId` argument); a 429 means the member already holds as many `pending` assets as their plan's positive quantity allows, or the call is rate limited, and a 403 with a plan requirement means the plan does not list the feature or lists it with quantity 0; a 502 means the storage provider could not start the upload."
        },
        "description": "Records a new `pending` asset from the declared `contentType`,\n`bytes` and `sha256`, and answers it with a short-lived upload URL.\nThe client sends the file's bytes to `upload.url` with one request\nusing `upload.method` and exactly the `upload.headers`, before\n`upload.expiresAt`, then calls `completeMediaAsset`. The server\nderives `kind` from `contentType` and sets `expiresAt` to the end\nof the upload window.\nRefused with 400 when `contentType` is not one the provider accepts\n(`MediaAssetQuota.contentTypes`), when `bytes` exceeds the\nper-kind limit (`maxImageBytes`, `maxVideoBytes`), when `backend`\nis one the provider does not serve, when `r2` is named with a\n`connectionId` or a `contentItemId`, when `contentItemId` does not\nname a live content item of the session organization, when `gdrive`\nis named without a `connectionId` while the caller has more than one\nlive Google Drive connection in the session organization, and when\n`retainUntil` is not in the future or\nlies beyond `maxRetentionDays` from now. Refused with 409 when the\nasset would take the organization past `bytesLimit`.\nWith `gdrive`, `contentItemId` names the content item the file is\nfor and so the folder `Blowhorn/activity/<contentItemId>/media/` in\nthe person's My Drive that stores it; omitted, the file goes in\n`Blowhorn/drafts/`, and a later content item write that names the\nasset files it under that item's media folder. With `r2` it is\nrefused with 400.\nWith `gdrive` and no `connectionId`, the server uses the caller's\nsingle live Google Drive connection in the session organization,\nand answers 404 when the caller has none. A `connectionId` that is\nnot the caller's own live Google Drive connection in the session\norganization receives 404. A storage provider that cannot start the\nupload answers 502.\nA member may hold at most as many `pending` assets in the organization\nas the plan's `PendingMediaUploadsPerMember` quantity allows. The\ncount is the member's live `pending` assets, whichever caller (a\nperson in the app or an OAuth client acting for them) started\nthem; when the quantity is above 0, a create once the count has\nreached it is refused with 429 (`MeshkitError429`). A plan that does\nnot list the feature or lists it with quantity 0 answers the\nplan-miss 403 instead. No permission key lifts it.\n`createdByClient` is provenance only and takes no part in the count.\nEvery create is a new asset; nothing is deduplicated by `sha256`. A\ncreate that is never completed is reaped when its upload window\nends.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating a media asset. Contains only client-settable\nfields; the owning `organizationId` and `createdBy` (from the\nsession), `kind` (derived from `contentType`), `status`,\n`rejectionReason`, `externalId`, `completedAt`, `expiresAt` and the\ntimestamps are server-owned and not accepted.\n",
                "additionalProperties": false,
                "required": [
                  "contentType",
                  "bytes",
                  "sha256",
                  "locationStripped",
                  "backend"
                ],
                "properties": {
                  "contentType": {
                    "type": "string",
                    "description": "Media type of the file, from a closed allowlist. The server sniffs the stored bytes on completion and rejects an upload whose real type differs. A provider may accept fewer types than this list (`MediaAssetQuota.contentTypes`).\n",
                    "enum": [
                      "image/png",
                      "image/jpeg",
                      "image/gif",
                      "image/webp",
                      "image/heic",
                      "video/mp4",
                      "video/quicktime",
                      "video/webm"
                    ],
                    "x-enum-varnames": [
                      "MediaAssetContentTypeImagePng",
                      "MediaAssetContentTypeImageJpeg",
                      "MediaAssetContentTypeImageGif",
                      "MediaAssetContentTypeImageWebp",
                      "MediaAssetContentTypeImageHeic",
                      "MediaAssetContentTypeVideoMp4",
                      "MediaAssetContentTypeVideoQuicktime",
                      "MediaAssetContentTypeVideoWebm"
                    ]
                  },
                  "bytes": {
                    "type": "integer",
                    "format": "int64",
                    "description": "Size of the file in bytes. Must not exceed the quota's limit for its kind.",
                    "minimum": 1,
                    "maximum": 5368709120
                  },
                  "sha256": {
                    "type": "string",
                    "description": "Lowercase hex SHA-256 of the exact bytes that will be uploaded.",
                    "minLength": 64,
                    "maxLength": 64,
                    "pattern": "^[0-9a-f]{64}$"
                  },
                  "name": {
                    "type": "string",
                    "description": "Display name of the file, typically its original file name.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "locationStripped": {
                    "type": "boolean",
                    "description": "Whether the client removed location metadata (EXIF and XMP GPS, maker notes, device serial numbers) from the file before hashing and uploading it. Recorded as sent.\n"
                  },
                  "backend": {
                    "description": "Where to store the file. Required, with no default: the client picks one of the backends `getMediaAssetQuota` lists in `backends`, and a create naming any other answers `400`.\n",
                    "type": "string",
                    "enum": [
                      "r2",
                      "gdrive"
                    ],
                    "x-enum-varnames": [
                      "MediaAssetBackendR2",
                      "MediaAssetBackendGdrive"
                    ]
                  },
                  "connectionId": {
                    "description": "The caller's own live Google Drive connection in the session organization. Optional with `backend` `gdrive`: omitted, the server uses the caller's single live Google Drive connection in the session organization (404 when there is none, 400 asking for `connectionId` when there is more than one). Refused with 400 when `backend` is `r2`.\n",
                    "x-go-name": "ConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "connectionId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "contentItemId": {
                    "description": "The content item (the post, comment or repost) the file is for. With `backend` `gdrive` the file is stored in `Blowhorn/activity/<contentItemId>/media/` in the person's My Drive, beside the files imported for the same item; omitted, it goes in `Blowhorn/drafts/` until a content item write names it. Refused with 400 when `backend` is `r2`, and when it does not name a live content item of the session organization (the check `mediaAssetIds` gets); no folder is made for it.\n",
                    "x-go-name": "ContentItemID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "contentItemId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "retainUntil": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the asset must stay downloadable until, for example a little after the post that uses it is scheduled. Omitted, the organization's default retention applies from completion.\n"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Media asset created",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Answer to `createMediaAsset`: the new `pending` asset and the grant to upload its bytes.",
                  "additionalProperties": false,
                  "required": [
                    "mediaAsset",
                    "upload"
                  ],
                  "properties": {
                    "mediaAsset": {
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Media Asset Schema",
                      "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "backend",
                        "kind",
                        "contentType",
                        "bytes",
                        "sha256",
                        "locationStripped",
                        "status",
                        "expiresAt",
                        "createdAt",
                        "updatedAt"
                      ],
                      "properties": {
                        "id": {
                          "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id"
                          },
                          "x-order": 1,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "organizationId": {
                          "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                          "x-go-name": "OrganizationID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "organization_id"
                          },
                          "x-order": 2,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "createdBy": {
                          "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                          "x-go-name": "CreatedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_by",
                            "json": "createdBy,omitempty"
                          },
                          "x-order": 3,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "backend": {
                          "description": "Where the bytes are stored (`r2` or `gdrive`).",
                          "x-oapi-codegen-extra-tags": {
                            "db": "backend"
                          },
                          "x-order": 4,
                          "type": "string",
                          "enum": [
                            "r2",
                            "gdrive"
                          ],
                          "x-enum-varnames": [
                            "MediaAssetBackendR2",
                            "MediaAssetBackendGdrive"
                          ]
                        },
                        "connectionId": {
                          "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                          "x-go-name": "ConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "connection_id",
                            "json": "connectionId,omitempty"
                          },
                          "x-order": 5,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "externalId": {
                          "type": "string",
                          "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                          "x-id-format": "external",
                          "minLength": 1,
                          "maxLength": 255,
                          "pattern": "^[A-Za-z0-9_-]+$",
                          "x-oapi-codegen-extra-tags": {
                            "db": "external_id",
                            "json": "externalId,omitempty"
                          },
                          "x-order": 6
                        },
                        "kind": {
                          "description": "Image or video, derived by the server from `contentType`.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "kind"
                          },
                          "x-order": 7,
                          "type": "string",
                          "enum": [
                            "image",
                            "video"
                          ],
                          "x-enum-varnames": [
                            "MediaAssetKindImage",
                            "MediaAssetKindVideo"
                          ]
                        },
                        "contentType": {
                          "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "content_type"
                          },
                          "x-order": 8,
                          "type": "string",
                          "enum": [
                            "image/png",
                            "image/jpeg",
                            "image/gif",
                            "image/webp",
                            "image/heic",
                            "video/mp4",
                            "video/quicktime",
                            "video/webm"
                          ],
                          "x-enum-varnames": [
                            "MediaAssetContentTypeImagePng",
                            "MediaAssetContentTypeImageJpeg",
                            "MediaAssetContentTypeImageGif",
                            "MediaAssetContentTypeImageWebp",
                            "MediaAssetContentTypeImageHeic",
                            "MediaAssetContentTypeVideoMp4",
                            "MediaAssetContentTypeVideoQuicktime",
                            "MediaAssetContentTypeVideoWebm"
                          ]
                        },
                        "bytes": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                          "minimum": 1,
                          "maximum": 5368709120,
                          "x-oapi-codegen-extra-tags": {
                            "db": "bytes"
                          },
                          "x-order": 9
                        },
                        "sha256": {
                          "type": "string",
                          "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                          "minLength": 64,
                          "maxLength": 64,
                          "pattern": "^[0-9a-f]{64}$",
                          "x-oapi-codegen-extra-tags": {
                            "db": "sha256"
                          },
                          "x-order": 10
                        },
                        "name": {
                          "type": "string",
                          "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-oapi-codegen-extra-tags": {
                            "db": "name",
                            "json": "name,omitempty"
                          },
                          "x-order": 11
                        },
                        "locationStripped": {
                          "type": "boolean",
                          "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                          "x-oapi-codegen-extra-tags": {
                            "db": "location_stripped"
                          },
                          "x-order": 12
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                          "enum": [
                            "pending",
                            "ready",
                            "rejected",
                            "expired"
                          ],
                          "x-enum-varnames": [
                            "MediaAssetStatusPending",
                            "MediaAssetStatusReady",
                            "MediaAssetStatusRejected",
                            "MediaAssetStatusExpired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 13
                        },
                        "rejectionReason": {
                          "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "rejection_reason",
                            "json": "rejectionReason,omitempty"
                          },
                          "x-order": 14,
                          "type": "string",
                          "enum": [
                            "missing",
                            "size",
                            "type",
                            "checksum"
                          ],
                          "x-enum-varnames": [
                            "MediaAssetRejectionReasonMissing",
                            "MediaAssetRejectionReasonSize",
                            "MediaAssetRejectionReasonType",
                            "MediaAssetRejectionReasonChecksum"
                          ]
                        },
                        "retainUntil": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "retain_until"
                          },
                          "x-order": 15
                        },
                        "completedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "completed_at"
                          },
                          "x-order": 16
                        },
                        "expiresAt": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 17
                        },
                        "createdAt": {
                          "description": "Timestamp of media asset creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 18,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last media asset modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 19,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "deletedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "json": "deletedAt,omitempty"
                          },
                          "x-order": 20
                        },
                        "createdByClient": {
                          "type": "string",
                          "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                          "maxLength": 255,
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_by_client",
                            "json": "createdByClient,omitempty"
                          },
                          "x-order": 21
                        },
                        "contentItemId": {
                          "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                          "x-go-name": "ContentItemID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "content_item_id",
                            "json": "contentItemId,omitempty"
                          },
                          "x-order": 22,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      }
                    },
                    "upload": {
                      "type": "object",
                      "description": "A short-lived grant to move one file's bytes: send one request with `method` to `url` carrying exactly `headers`, before `expiresAt`. The URL is the only credential, it covers this one file, and it must be treated as a secret: never store it, log it or put it in a content item.\n",
                      "additionalProperties": false,
                      "required": [
                        "method",
                        "url",
                        "headers",
                        "expiresAt"
                      ],
                      "properties": {
                        "method": {
                          "type": "string",
                          "description": "HTTP method to use. `PUT` for an upload, `GET` for a download.",
                          "enum": [
                            "PUT",
                            "GET"
                          ],
                          "x-enum-casing-exempt": true,
                          "x-enum-varnames": [
                            "MediaAssetTransferMethodPut",
                            "MediaAssetTransferMethodGet"
                          ]
                        },
                        "url": {
                          "type": "string",
                          "format": "uri",
                          "description": "Absolute HTTPS URL to send the request to.",
                          "maxLength": 4096
                        },
                        "headers": {
                          "type": "object",
                          "description": "Headers the request must carry, verbatim (for an upload, at least `Content-Type`, and any integrity header the signature binds). Empty when none are needed. Never contains an authorization header.\n",
                          "additionalProperties": {
                            "type": "string",
                            "maxLength": 1024
                          },
                          "x-go-type": "map[string]string"
                        },
                        "expiresAt": {
                          "description": "Time the URL stops working.",
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - the caller lacks the Create Content Item key. Nothing is recorded. When the organization's plan does not list `PendingMediaUploadsPerMember` or lists it with `quantity` `0`, the refusal is a plan miss: a `MeshkitError` body that carries `planRequirement`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              },
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/import": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Make a ready media asset from a Google Drive file the person picked",
        "operationId": "importMediaAsset",
        "description": "Records a `ready` `gdrive` asset for a file the person picked with\nGoogle Picker in the Picker session `pickerSessionId`, so a content\nitem can post it without a link. The client uploads no bytes: the\nserver reads the file through the session's Google Drive\nconnection (scope `drive.file`, which reaches a file the person\npicked and no other), checks its type against\n`MediaAssetQuota.contentTypes` and its size against\n`maxImageBytes` or `maxVideoBytes`, and copies it into the\nperson's My Drive under `Blowhorn/activity/<contentItemId>/media/`\n(`Blowhorn/drafts/` when `contentItemId` is omitted), even\nwhen the picked file is already in that Drive. The asset names the\ncopy by `externalId`, and `sha256` is the hash of the copied bytes.\nThe copy is the provider's own, kept like an uploaded `gdrive`\nfile, so a later edit or removal of the picked file never changes\nthe asset. `contentType`, `bytes`, `sha256` and `name` are\nserver-derived, `locationStripped` is `false` (the bytes are\ncopied as they are), `kind` follows `contentType`, and\n`completedAt` is set at once. A Drive file name longer than 255\ncharacters is shortened to 255, keeping its extension, so every\npickable file imports. Files in shared drives import the\nsame way as files in My Drive. A different version of the same\nmedia is a new import, which makes a new copy: no versions are kept.\nWith no `pickerSessionId` the server reads `driveFileId` through\nthe caller's Google Drive connection (`connectionId`, or the single\nlive one), which works when that connection can already read the\nfile: one the person picked earlier, one Blowhorn created, or one a\nPicker opened with `fileIds` just let it read. When it cannot, the\ncall is refused with 422 and a `MediaAssetImportRefusal` whose `code`\nnames why: `notShared` (the file is not shared with Blowhorn: open\nthe Picker on it with `createMediaAssetPickerSession` and its\n`fileIds`), `copyDisabled` (the file's owner turned off copying for\nreaders, so Blowhorn cannot copy it) or `notMedia` (the file is not\nan image or a video: a folder, a Google Docs file, a PDF). A session\nimport that meets one of them answers the same 422.\nRefused with 400 when `driveFileId` is not among the files the\nsession picked (with a session), when it is an image or video of a\ntype the provider does not accept, when it is larger than the limit\nof its kind, when `connectionId` differs from the session's\nconnection, when `contentItemId` does not name a\nlive content item of the session organization, and when\n`retainUntil` is not in\nthe future or lies beyond `maxRetentionDays` from now. Refused with\n404 when the session is not the caller's own in the session\norganization, or when the connection (the session's, or\n`connectionId`) is not the caller's own live Google Drive\nconnection. Refused with 409 when the\nsession is not `picked` (it is still `pending`, canceled or\nexpired) or when the asset would take the organization past\n`bytesLimit`. Answered 502 when Google Drive could not be read.\nEvery import is a new asset: nothing is deduplicated by `sha256`\nor `externalId`. An import never holds a `pending` asset, so it\ncounts against no pending limit. It takes the Create Content Item\nkey. It is not a hosted MCP tool: the pick happens in a browser\npage only the person can use, and the call reads a file out of the\nperson's Drive on a pick an AI app cannot make.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for making a `ready` asset from a Google Drive file the\nperson picked, or one the Google Drive connection can already read.\nContains only client-settable fields: the type, size, hash and name\nare read from the file by the server.\n",
                "additionalProperties": false,
                "required": [
                  "driveFileId"
                ],
                "properties": {
                  "pickerSessionId": {
                    "description": "The Picker session in which the person picked the file. Its status must be `picked`. Omitted, the server reads the file through the caller's Google Drive connection and refuses by name (422) one it cannot read or copy.\n",
                    "x-go-name": "PickerSessionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "pickerSessionId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "driveFileId": {
                    "description": "Google Drive file ID: one of the session's `pickedFiles` when `pickerSessionId` is sent, otherwise any file the connection can read.\n",
                    "x-go-name": "DriveFileID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "driveFileId"
                    },
                    "type": "string",
                    "x-id-format": "external",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "^[A-Za-z0-9_-]+$"
                  },
                  "connectionId": {
                    "description": "The caller's own live Google Drive connection in the session organization. With no `pickerSessionId` it selects the connection the server reads through: omitted, the server uses the caller's single live Google Drive connection (404 when there is none, 400 asking for `connectionId` when there is more than one). With a session it must be the session's connection, else 400.\n",
                    "x-go-name": "ConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "connectionId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "contentItemId": {
                    "description": "The content item (the post, comment or repost) the media is for. The server copies the file into `Blowhorn/activity/<contentItemId>/media/` in the person's My Drive; omitted, the copy goes in `Blowhorn/drafts/` until a content item write names it. Refused with 400 when it does not name a live content item of the session organization (the check `mediaAssetIds` gets); no folder is made for it.\n",
                    "x-go-name": "ContentItemID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "contentItemId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "retainUntil": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the asset must stay usable until, for example a little after the post that uses it is scheduled. Omitted, the organization's default retention applies from the import.\n"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Media asset imported",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Media Asset Schema",
                  "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "backend",
                    "kind",
                    "contentType",
                    "bytes",
                    "sha256",
                    "locationStripped",
                    "status",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "backend": {
                      "description": "Where the bytes are stored (`r2` or `gdrive`).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "backend"
                      },
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "r2",
                        "gdrive"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetBackendR2",
                        "MediaAssetBackendGdrive"
                      ]
                    },
                    "connectionId": {
                      "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_id",
                        "json": "connectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "externalId": {
                      "type": "string",
                      "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "external_id",
                        "json": "externalId,omitempty"
                      },
                      "x-order": 6
                    },
                    "kind": {
                      "description": "Image or video, derived by the server from `contentType`.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 7,
                      "type": "string",
                      "enum": [
                        "image",
                        "video"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetKindImage",
                        "MediaAssetKindVideo"
                      ]
                    },
                    "contentType": {
                      "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_type"
                      },
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "image/png",
                        "image/jpeg",
                        "image/gif",
                        "image/webp",
                        "image/heic",
                        "video/mp4",
                        "video/quicktime",
                        "video/webm"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetContentTypeImagePng",
                        "MediaAssetContentTypeImageJpeg",
                        "MediaAssetContentTypeImageGif",
                        "MediaAssetContentTypeImageWebp",
                        "MediaAssetContentTypeImageHeic",
                        "MediaAssetContentTypeVideoMp4",
                        "MediaAssetContentTypeVideoQuicktime",
                        "MediaAssetContentTypeVideoWebm"
                      ]
                    },
                    "bytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                      "minimum": 1,
                      "maximum": 5368709120,
                      "x-oapi-codegen-extra-tags": {
                        "db": "bytes"
                      },
                      "x-order": 9
                    },
                    "sha256": {
                      "type": "string",
                      "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                      "minLength": 64,
                      "maxLength": 64,
                      "pattern": "^[0-9a-f]{64}$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "sha256"
                      },
                      "x-order": 10
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      },
                      "x-order": 11
                    },
                    "locationStripped": {
                      "type": "boolean",
                      "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "location_stripped"
                      },
                      "x-order": 12
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                      "enum": [
                        "pending",
                        "ready",
                        "rejected",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetStatusPending",
                        "MediaAssetStatusReady",
                        "MediaAssetStatusRejected",
                        "MediaAssetStatusExpired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 13
                    },
                    "rejectionReason": {
                      "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "rejection_reason",
                        "json": "rejectionReason,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "missing",
                        "size",
                        "type",
                        "checksum"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetRejectionReasonMissing",
                        "MediaAssetRejectionReasonSize",
                        "MediaAssetRejectionReasonType",
                        "MediaAssetRejectionReasonChecksum"
                      ]
                    },
                    "retainUntil": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retain_until"
                      },
                      "x-order": 15
                    },
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "completed_at"
                      },
                      "x-order": 16
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 17
                    },
                    "createdAt": {
                      "description": "Timestamp of media asset creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last media asset modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 19,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 20
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 21
                    },
                    "contentItemId": {
                      "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                      "x-go-name": "ContentItemID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_item_id",
                        "json": "contentItemId,omitempty"
                      },
                      "x-order": 22,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "422": {
            "description": "Unprocessable - the file cannot be imported, and `code` says why (`MediaAssetImportRefusal`). Nothing is copied or recorded.\n",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Body of the 422 `importMediaAsset` answers when it refuses a file by name.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Why `importMediaAsset` cannot copy a file: `notShared` (the file is not shared with Blowhorn: open the Picker on it with `createMediaAssetPickerSession` and its `fileIds`), `copyDisabled` (the file's owner turned off copying for readers) or `notMedia` (the file is not an image or a video).\n",
                      "enum": [
                        "notShared",
                        "copyDisabled",
                        "notMedia"
                      ],
                      "x-enum-casing-exempt": true,
                      "x-enum-varnames": [
                        "MediaAssetImportRefusalCodeNotShared",
                        "MediaAssetImportRefusalCodeCopyDisabled",
                        "MediaAssetImportRefusalCodeNotMedia"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "description": "A sentence a person can read, naming the file's problem and what to do about it.",
                      "maxLength": 1024
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/picker-sessions": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Start a Google Picker session",
        "operationId": "createMediaAssetPickerSession",
        "description": "Starts a Picker session: one pick of Google Drive files by the\ncaller, through one of their Google Drive connections. The answer\ncarries `pickerUrl`, the address of the provider's Picker page,\nwhich the desktop app opens in the system browser. The person\npicks files there, the page records the picked ids on the session,\nand the app reads them back with `getMediaAssetPickerSession`\nbefore it calls `importMediaAsset` for each. `includeSharedDrives`\n(default `true`) lets the person pick from shared drives as well\nas My Drive. `fileIds` makes the Picker open on those Drive files\n(Google's `DocsView.setFileIds`), so one click on a file Blowhorn\ncannot read yet gives its connection access to it; the pick is not\nlimited to them. The session is the caller's own, lapses at\n`expiresAt` and is `pending` until the person confirms or cancels\nthe pick.\nWith no `connectionId` the server uses the caller's single live\nGoogle Drive connection in the session organization, and refuses\nwith 400 asking for `connectionId` when there is more than one. A\n`connectionId` that is not the caller's own live Google Drive\nconnection receives 404, as does a caller with none. Takes the\nCreate Content Item key. Not a hosted MCP tool: the Picker is a\npage for a person.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for starting a Picker session. Contains only client-settable fields.",
                "additionalProperties": false,
                "properties": {
                  "connectionId": {
                    "description": "The caller's own live Google Drive connection in the session organization. Omitted, the server uses the caller's single live Google Drive connection (404 when there is none, 400 asking for `connectionId` when there is more than one).\n",
                    "x-go-name": "ConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "connectionId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "includeSharedDrives": {
                    "type": "boolean",
                    "default": true,
                    "description": "Whether the person may also pick files from shared drives. `false` limits the Picker to My Drive."
                  },
                  "fileIds": {
                    "type": "array",
                    "description": "Drive files the Picker opens on (Google's `DocsView.setFileIds`), so the person finds and picks them with one click: the way to let the connection read a file `importMediaAsset` refused as `notShared`. The pick is not limited to them. Omitted or empty, the Picker opens on the person's Drive as before.\n",
                    "maxItems": 100,
                    "items": {
                      "type": "string",
                      "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "json": "fileIds,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Picker session started",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One pick of Google Drive files by a person. The session belongs to the caller who started it. It carries no Google token: `pickerUrl` is the provider's own page, and the Google Drive connection stays on the server.\n",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "status",
                    "pickerUrl",
                    "includeSharedDrives",
                    "pickedFiles",
                    "expiresAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated Picker session ID.",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of a Picker session. `pending` until the person confirms or cancels the pick; `picked` once they confirmed and `pickedFiles` holds their files; `canceled` when they closed the Picker; `expired` once `expiresAt` passed. Evaluated when the session is read.\n",
                      "enum": [
                        "pending",
                        "picked",
                        "canceled",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetPickerSessionStatusPending",
                        "MediaAssetPickerSessionStatusPicked",
                        "MediaAssetPickerSessionStatusCanceled",
                        "MediaAssetPickerSessionStatusExpired"
                      ]
                    },
                    "pickerUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Absolute HTTPS URL of the provider's Picker page for this session. The desktop app opens it in the system browser. It works for the signed-in person only until `expiresAt`; never log it or put it in a content item.\n",
                      "maxLength": 4096
                    },
                    "connectionId": {
                      "description": "The Google Drive connection the session picks through. Omitted when that connection was later deleted.",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "connectionId,omitempty"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "includeSharedDrives": {
                      "type": "boolean",
                      "description": "Whether the Picker offers shared drives as well as My Drive."
                    },
                    "pickedFiles": {
                      "type": "array",
                      "description": "The files the person picked. Empty until `status` is `picked`.",
                      "items": {
                        "type": "object",
                        "description": "One file the person picked in a Picker session, as Google Picker described it.",
                        "additionalProperties": false,
                        "required": [
                          "driveFileId",
                          "name",
                          "contentType"
                        ],
                        "properties": {
                          "driveFileId": {
                            "type": "string",
                            "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
                            "x-id-format": "external",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[A-Za-z0-9_-]+$",
                            "x-go-name": "DriveFileID",
                            "x-oapi-codegen-extra-tags": {
                              "json": "driveFileId"
                            }
                          },
                          "name": {
                            "type": "string",
                            "description": "File name in Drive, shortened to 255 characters (keeping its extension) when Drive's is longer.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "contentType": {
                            "type": "string",
                            "description": "Media type Google Drive reports. The import checks it against `MediaAssetQuota.contentTypes`; it can be one the provider refuses.",
                            "minLength": 1,
                            "maxLength": 255
                          }
                        }
                      },
                      "maxItems": 100
                    },
                    "expiresAt": {
                      "description": "Time the session stops working. After it the status reads `expired`.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/picker-sessions/{pickerSessionId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Read a Google Picker session",
        "operationId": "getMediaAssetPickerSession",
        "description": "Returns the caller's own Picker session: its `status` and, once\nthe person confirmed the pick, the files they picked in\n`pickedFiles`. The app polls it while the Picker page is open in\nthe browser. A session that is not the caller's own in the session\norganization, and one that does not exist, receive the same 404.\nTakes the Create Content Item key, the key of the import it feeds.\nNot a hosted MCP tool.\n",
        "parameters": [
          {
            "name": "pickerSessionId",
            "in": "path",
            "description": "Picker session ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Picker session",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One pick of Google Drive files by a person. The session belongs to the caller who started it. It carries no Google token: `pickerUrl` is the provider's own page, and the Google Drive connection stays on the server.\n",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "status",
                    "pickerUrl",
                    "includeSharedDrives",
                    "pickedFiles",
                    "expiresAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated Picker session ID.",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of a Picker session. `pending` until the person confirms or cancels the pick; `picked` once they confirmed and `pickedFiles` holds their files; `canceled` when they closed the Picker; `expired` once `expiresAt` passed. Evaluated when the session is read.\n",
                      "enum": [
                        "pending",
                        "picked",
                        "canceled",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetPickerSessionStatusPending",
                        "MediaAssetPickerSessionStatusPicked",
                        "MediaAssetPickerSessionStatusCanceled",
                        "MediaAssetPickerSessionStatusExpired"
                      ]
                    },
                    "pickerUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Absolute HTTPS URL of the provider's Picker page for this session. The desktop app opens it in the system browser. It works for the signed-in person only until `expiresAt`; never log it or put it in a content item.\n",
                      "maxLength": 4096
                    },
                    "connectionId": {
                      "description": "The Google Drive connection the session picks through. Omitted when that connection was later deleted.",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "connectionId,omitempty"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "includeSharedDrives": {
                      "type": "boolean",
                      "description": "Whether the Picker offers shared drives as well as My Drive."
                    },
                    "pickedFiles": {
                      "type": "array",
                      "description": "The files the person picked. Empty until `status` is `picked`.",
                      "items": {
                        "type": "object",
                        "description": "One file the person picked in a Picker session, as Google Picker described it.",
                        "additionalProperties": false,
                        "required": [
                          "driveFileId",
                          "name",
                          "contentType"
                        ],
                        "properties": {
                          "driveFileId": {
                            "type": "string",
                            "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
                            "x-id-format": "external",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[A-Za-z0-9_-]+$",
                            "x-go-name": "DriveFileID",
                            "x-oapi-codegen-extra-tags": {
                              "json": "driveFileId"
                            }
                          },
                          "name": {
                            "type": "string",
                            "description": "File name in Drive, shortened to 255 characters (keeping its extension) when Drive's is longer.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "contentType": {
                            "type": "string",
                            "description": "Media type Google Drive reports. The import checks it against `MediaAssetQuota.contentTypes`; it can be one the provider refuses.",
                            "minLength": 1,
                            "maxLength": 255
                          }
                        }
                      },
                      "maxItems": 100
                    },
                    "expiresAt": {
                      "description": "Time the session stops working. After it the status reads `expired`.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/settings": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Get when the organization's media copies are removed",
        "operationId": "getMediaAssetSettings",
        "description": "Answers the organization's media setting: `removeMediaAfterPosting`,\nwhen Blowhorn's copy of a post's media is removed once the post is\nwritten back as posted (`rightAfter`, `after30Days` or `never`). An\norganization that never set it reads `after30Days`. The setting\ncovers the media copies only: `Blowhorn/activity/<content item\nid>/diagnostics/` is never removed. Takes the View Content Items\nkey. Not a hosted MCP tool.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media settings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The organization's media settings. An organization that never set `removeMediaAfterPosting` reads `after30Days`.\n",
                  "additionalProperties": false,
                  "required": [
                    "removeMediaAfterPosting"
                  ],
                  "properties": {
                    "removeMediaAfterPosting": {
                      "type": "string",
                      "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
                      "enum": [
                        "rightAfter",
                        "after30Days",
                        "never"
                      ],
                      "x-enum-casing-exempt": true,
                      "x-enum-varnames": [
                        "MediaAssetRemovalRightAfter",
                        "MediaAssetRemovalAfter30Days",
                        "MediaAssetRemovalNever"
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Set when the organization's media copies are removed",
        "operationId": "updateMediaAssetSettings",
        "description": "Sets `removeMediaAfterPosting` and answers the stored setting. It\napplies to a post written back as posted from then on; a copy\nalready scheduled to be removed keeps the time it was given.\nBecause `rightAfter` deletes media, the call takes the Edit Content\nItem key and an organization admin: a member who is not one answers\n403 and nothing is written. Not a hosted MCP tool: it can delete\nfiles, so it is a de facto delete (Rule 48).\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for changing the organization's media settings. Contains only client-settable fields.",
                "additionalProperties": false,
                "required": [
                  "removeMediaAfterPosting"
                ],
                "properties": {
                  "removeMediaAfterPosting": {
                    "type": "string",
                    "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
                    "enum": [
                      "rightAfter",
                      "after30Days",
                      "never"
                    ],
                    "x-enum-casing-exempt": true,
                    "x-enum-varnames": [
                      "MediaAssetRemovalRightAfter",
                      "MediaAssetRemovalAfter30Days",
                      "MediaAssetRemovalNever"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Media settings updated",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The organization's media settings. An organization that never set `removeMediaAfterPosting` reads `after30Days`.\n",
                  "additionalProperties": false,
                  "required": [
                    "removeMediaAfterPosting"
                  ],
                  "properties": {
                    "removeMediaAfterPosting": {
                      "type": "string",
                      "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
                      "enum": [
                        "rightAfter",
                        "after30Days",
                        "never"
                      ],
                      "x-enum-casing-exempt": true,
                      "x-enum-varnames": [
                        "MediaAssetRemovalRightAfter",
                        "MediaAssetRemovalAfter30Days",
                        "MediaAssetRemovalNever"
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/quota": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Get the media asset limits and usage of the organization",
        "operationId": "getMediaAssetQuota",
        "x-mcp": {
          "expose": true,
          "title": "Get the media asset limits and usage",
          "scope": "content:read",
          "description": "Read-only. Returns the limits `createMediaAsset` enforces in the organization of the authenticated session, and how much of its storage is in use: the accepted `contentTypes`, the per-kind byte limits, the retention limit, the storage limit, the `backends` the provider serves and the caller's own live Google Drive connections (`driveConnections`, each with an `id` and a `name`). Read it before uploading, pick a backend from `backends`, and refuse an oversized or unsupported file before calling `createMediaAsset`. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Answers the limits `createMediaAsset` and `updateMediaAsset`\nenforce in the session organization, and how much of its storage\nis in use. A client reads it before uploading so it refuses an\noversized or unsupported file by name instead of meeting a 400.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset quota",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The media asset limits of the session organization and its current storage use.",
                  "additionalProperties": false,
                  "required": [
                    "backends",
                    "contentTypes",
                    "maxImageBytes",
                    "maxVideoBytes",
                    "uploadWindowSeconds",
                    "defaultRetentionDays",
                    "maxRetentionDays",
                    "bytesLimit",
                    "bytesUsed",
                    "driveConnections"
                  ],
                  "properties": {
                    "backends": {
                      "type": "array",
                      "description": "Backends this provider serves for the organization, and the only statement of what it serves. A create must name one of them in `backend` (there is no default); naming another is refused with 400.\n",
                      "items": {
                        "type": "string",
                        "description": "Where the asset's bytes are stored. `r2` is the provider's own private object storage; `gdrive` is the uploading person's Google Drive, reached through their Google Drive connection. Neither is a default: a provider states the ones it serves in `MediaAssetQuota.backends`, and a create names one of them. A reader never branches on it: `getMediaAssetDownload` answers the same shape for both.\n",
                        "enum": [
                          "r2",
                          "gdrive"
                        ],
                        "x-enum-varnames": [
                          "MediaAssetBackendR2",
                          "MediaAssetBackendGdrive"
                        ]
                      }
                    },
                    "contentTypes": {
                      "type": "array",
                      "description": "Content types this provider accepts.",
                      "items": {
                        "type": "string",
                        "description": "Media type of the file, from a closed allowlist. The server sniffs the stored bytes on completion and rejects an upload whose real type differs. A provider may accept fewer types than this list (`MediaAssetQuota.contentTypes`).\n",
                        "enum": [
                          "image/png",
                          "image/jpeg",
                          "image/gif",
                          "image/webp",
                          "image/heic",
                          "video/mp4",
                          "video/quicktime",
                          "video/webm"
                        ],
                        "x-enum-varnames": [
                          "MediaAssetContentTypeImagePng",
                          "MediaAssetContentTypeImageJpeg",
                          "MediaAssetContentTypeImageGif",
                          "MediaAssetContentTypeImageWebp",
                          "MediaAssetContentTypeImageHeic",
                          "MediaAssetContentTypeVideoMp4",
                          "MediaAssetContentTypeVideoQuicktime",
                          "MediaAssetContentTypeVideoWebm"
                        ]
                      }
                    },
                    "maxImageBytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Largest image a create accepts, in bytes.",
                      "minimum": 1,
                      "maximum": 5368709120
                    },
                    "maxVideoBytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Largest video a create accepts, in bytes.",
                      "minimum": 1,
                      "maximum": 5368709120
                    },
                    "uploadWindowSeconds": {
                      "type": "integer",
                      "description": "How long a `pending` asset waits for its upload and completion before it expires, in seconds.",
                      "minimum": 60,
                      "maximum": 604800
                    },
                    "defaultRetentionDays": {
                      "type": "integer",
                      "description": "Days a `ready` asset is kept when no `retainUntil` was set, or when `retainUntil` is earlier than this clock for an asset an item named and released, and no unposted, unretracted content item names it, counted from the time it stopped being named (from `completedAt` for an asset never named, such as a drafts asset). An asset named by an unposted, unretracted content item is not on this clock.\n",
                      "minimum": 1,
                      "maximum": 3650
                    },
                    "maxRetentionDays": {
                      "type": "integer",
                      "description": "Furthest `retainUntil` may lie from now, in days.",
                      "minimum": 1,
                      "maximum": 3650
                    },
                    "bytesLimit": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Total bytes the organization's live `pending` and `ready` assets may hold. Null when the organization has no storage limit.",
                      "minimum": 0,
                      "nullable": true
                    },
                    "bytesUsed": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Total bytes of the organization's live `pending` and `ready` assets. Null when it could not be measured, which must be presented as unknown; a number, including 0, is a measurement.\n",
                      "minimum": 0,
                      "nullable": true
                    },
                    "driveConnections": {
                      "type": "array",
                      "description": "The caller's own live Google Drive connections in the session organization, server-set; empty when there are none. A client with only the content scopes reads it to pick a `connectionId` for a `gdrive` create when it holds more than one, without `connections:read`.\n",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "name"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "type": "string",
                            "description": "Display name of the Google Drive connection.",
                            "maxLength": 255
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/{mediaAssetId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Get a media asset by ID",
        "operationId": "getMediaAsset",
        "x-mcp": {
          "expose": true,
          "title": "Get a media asset",
          "scope": "content:read",
          "description": "Read-only. Returns the media asset with the given ID in the organization of the authenticated session, including its status (`pending`, `ready`, `rejected` or `expired`) and, for a rejected asset, its `rejectionReason`. It carries no download or upload URL. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset response",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Media Asset Schema",
                  "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "backend",
                    "kind",
                    "contentType",
                    "bytes",
                    "sha256",
                    "locationStripped",
                    "status",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "backend": {
                      "description": "Where the bytes are stored (`r2` or `gdrive`).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "backend"
                      },
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "r2",
                        "gdrive"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetBackendR2",
                        "MediaAssetBackendGdrive"
                      ]
                    },
                    "connectionId": {
                      "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_id",
                        "json": "connectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "externalId": {
                      "type": "string",
                      "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "external_id",
                        "json": "externalId,omitempty"
                      },
                      "x-order": 6
                    },
                    "kind": {
                      "description": "Image or video, derived by the server from `contentType`.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 7,
                      "type": "string",
                      "enum": [
                        "image",
                        "video"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetKindImage",
                        "MediaAssetKindVideo"
                      ]
                    },
                    "contentType": {
                      "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_type"
                      },
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "image/png",
                        "image/jpeg",
                        "image/gif",
                        "image/webp",
                        "image/heic",
                        "video/mp4",
                        "video/quicktime",
                        "video/webm"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetContentTypeImagePng",
                        "MediaAssetContentTypeImageJpeg",
                        "MediaAssetContentTypeImageGif",
                        "MediaAssetContentTypeImageWebp",
                        "MediaAssetContentTypeImageHeic",
                        "MediaAssetContentTypeVideoMp4",
                        "MediaAssetContentTypeVideoQuicktime",
                        "MediaAssetContentTypeVideoWebm"
                      ]
                    },
                    "bytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                      "minimum": 1,
                      "maximum": 5368709120,
                      "x-oapi-codegen-extra-tags": {
                        "db": "bytes"
                      },
                      "x-order": 9
                    },
                    "sha256": {
                      "type": "string",
                      "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                      "minLength": 64,
                      "maxLength": 64,
                      "pattern": "^[0-9a-f]{64}$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "sha256"
                      },
                      "x-order": 10
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      },
                      "x-order": 11
                    },
                    "locationStripped": {
                      "type": "boolean",
                      "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "location_stripped"
                      },
                      "x-order": 12
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                      "enum": [
                        "pending",
                        "ready",
                        "rejected",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetStatusPending",
                        "MediaAssetStatusReady",
                        "MediaAssetStatusRejected",
                        "MediaAssetStatusExpired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 13
                    },
                    "rejectionReason": {
                      "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "rejection_reason",
                        "json": "rejectionReason,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "missing",
                        "size",
                        "type",
                        "checksum"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetRejectionReasonMissing",
                        "MediaAssetRejectionReasonSize",
                        "MediaAssetRejectionReasonType",
                        "MediaAssetRejectionReasonChecksum"
                      ]
                    },
                    "retainUntil": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retain_until"
                      },
                      "x-order": 15
                    },
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "completed_at"
                      },
                      "x-order": 16
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 17
                    },
                    "createdAt": {
                      "description": "Timestamp of media asset creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last media asset modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 19,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 20
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 21
                    },
                    "contentItemId": {
                      "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                      "x-go-name": "ContentItemID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_item_id",
                        "json": "contentItemId,omitempty"
                      },
                      "x-order": 22,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Change how long a media asset is kept",
        "operationId": "updateMediaAsset",
        "description": "Sets `retainUntil`, the only field of an asset that changes after\ncreate, for example when the post that uses it is rescheduled. On a\n`ready` asset that no item ever named, `expiresAt` becomes `retainUntil`,\nso retention can be shortened as well as extended (for an asset an\nitem named and released it can only lengthen the stay); on a `pending` asset it is recorded\nand applied when the asset is completed. While an unposted,\nunretracted content item names the asset, it does not expire:\n`retainUntil` is recorded and read back but moves nothing until the\nasset is no longer named by one, then the asset expires at the later of\n`retainUntil` and `defaultRetentionDays` after it stopped being named\n(see `expiresAt`). Refused with 400 when\n`retainUntil` is not in the future or lies beyond\n`maxRetentionDays` from now, and with 409 when the asset is\n`rejected` or `expired`.\n",
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for changing how long a media asset is kept. Retention is the only field that changes after create.",
                "additionalProperties": false,
                "required": [
                  "retainUntil"
                ],
                "properties": {
                  "retainUntil": {
                    "type": "string",
                    "format": "date-time",
                    "description": "New time the asset must stay downloadable until. Must be in the future and within `maxRetentionDays` from now."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Media asset updated",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Media Asset Schema",
                  "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "backend",
                    "kind",
                    "contentType",
                    "bytes",
                    "sha256",
                    "locationStripped",
                    "status",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "backend": {
                      "description": "Where the bytes are stored (`r2` or `gdrive`).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "backend"
                      },
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "r2",
                        "gdrive"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetBackendR2",
                        "MediaAssetBackendGdrive"
                      ]
                    },
                    "connectionId": {
                      "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_id",
                        "json": "connectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "externalId": {
                      "type": "string",
                      "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "external_id",
                        "json": "externalId,omitempty"
                      },
                      "x-order": 6
                    },
                    "kind": {
                      "description": "Image or video, derived by the server from `contentType`.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 7,
                      "type": "string",
                      "enum": [
                        "image",
                        "video"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetKindImage",
                        "MediaAssetKindVideo"
                      ]
                    },
                    "contentType": {
                      "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_type"
                      },
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "image/png",
                        "image/jpeg",
                        "image/gif",
                        "image/webp",
                        "image/heic",
                        "video/mp4",
                        "video/quicktime",
                        "video/webm"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetContentTypeImagePng",
                        "MediaAssetContentTypeImageJpeg",
                        "MediaAssetContentTypeImageGif",
                        "MediaAssetContentTypeImageWebp",
                        "MediaAssetContentTypeImageHeic",
                        "MediaAssetContentTypeVideoMp4",
                        "MediaAssetContentTypeVideoQuicktime",
                        "MediaAssetContentTypeVideoWebm"
                      ]
                    },
                    "bytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                      "minimum": 1,
                      "maximum": 5368709120,
                      "x-oapi-codegen-extra-tags": {
                        "db": "bytes"
                      },
                      "x-order": 9
                    },
                    "sha256": {
                      "type": "string",
                      "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                      "minLength": 64,
                      "maxLength": 64,
                      "pattern": "^[0-9a-f]{64}$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "sha256"
                      },
                      "x-order": 10
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      },
                      "x-order": 11
                    },
                    "locationStripped": {
                      "type": "boolean",
                      "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "location_stripped"
                      },
                      "x-order": 12
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                      "enum": [
                        "pending",
                        "ready",
                        "rejected",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetStatusPending",
                        "MediaAssetStatusReady",
                        "MediaAssetStatusRejected",
                        "MediaAssetStatusExpired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 13
                    },
                    "rejectionReason": {
                      "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "rejection_reason",
                        "json": "rejectionReason,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "missing",
                        "size",
                        "type",
                        "checksum"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetRejectionReasonMissing",
                        "MediaAssetRejectionReasonSize",
                        "MediaAssetRejectionReasonType",
                        "MediaAssetRejectionReasonChecksum"
                      ]
                    },
                    "retainUntil": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retain_until"
                      },
                      "x-order": 15
                    },
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "completed_at"
                      },
                      "x-order": 16
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 17
                    },
                    "createdAt": {
                      "description": "Timestamp of media asset creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last media asset modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 19,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 20
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 21
                    },
                    "contentItemId": {
                      "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                      "x-go-name": "ContentItemID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_item_id",
                        "json": "contentItemId,omitempty"
                      },
                      "x-order": 22,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Delete a media asset",
        "operationId": "deleteMediaAsset",
        "description": "Deletes the asset, whatever its status: from then on it answers 404\nand no download is minted for it. The stored bytes of an `r2` asset\nare removed. For a `gdrive` asset Blowhorn's copy moves to the\nDrive trash of the person who owns the connection; the original the\ncopy was made from is never touched, and nothing in the activity's\n`diagnostics/` folder is. Deleting does not check whether a content\nitem still refers to the asset; a content item that does is refused\nby name when it is posted.\n",
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Media asset deleted"
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/{mediaAssetId}/complete": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Complete a media asset upload",
        "operationId": "completeMediaAsset",
        "x-mcp": {
          "expose": true,
          "title": "Complete a media asset upload",
          "scope": "content:write",
          "description": "Call after the file bytes were sent to `upload.url`. Checks the stored bytes against the declared size, content type and SHA-256. On a match the asset becomes `ready` and its id can go in the `mediaAssetIds` of `insertContentItem` or `updateContentItem`. On a size, type or checksum mismatch the asset becomes `rejected` with a `rejectionReason`, its bytes are removed, and the call answers 409: create a new asset to try again. When the bytes are not stored yet the call answers 409 and the asset stays `pending`: retry after the upload finishes. Completing an asset that is already `ready` answers it unchanged, so a retry is safe. Completing a `rejected` or `expired` asset answers 409. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Checks the stored bytes of a `pending` asset against its\ndeclaration: the size must equal `bytes`, the type sniffed from the\nbytes must be `contentType` (the extension and any declared header\nare never trusted), and the SHA-256 must equal `sha256`. On a match\nthe asset becomes `ready`, `completedAt` is set and `expiresAt`\nmoves to the end of its retention. On a size, type or checksum\nmismatch the asset becomes `rejected` with a `rejectionReason`, its\nstored bytes are removed, and the call is refused with 409; the\nclient creates a new asset to try again. When the bytes of a\n`pending` asset are not stored yet, the call is refused with 409 and\nthe asset stays `pending` (nothing is removed and no reason is\nrecorded), so a client that completes before its upload finishes\nretries after it does.\nCompleting a `ready` asset answers it unchanged, so a retried\ncompletion is safe. Completing a `rejected` or `expired` asset is\nrefused with 409.\n",
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset ready",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Media Asset Schema",
                  "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "backend",
                    "kind",
                    "contentType",
                    "bytes",
                    "sha256",
                    "locationStripped",
                    "status",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "backend": {
                      "description": "Where the bytes are stored (`r2` or `gdrive`).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "backend"
                      },
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "r2",
                        "gdrive"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetBackendR2",
                        "MediaAssetBackendGdrive"
                      ]
                    },
                    "connectionId": {
                      "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_id",
                        "json": "connectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "externalId": {
                      "type": "string",
                      "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "external_id",
                        "json": "externalId,omitempty"
                      },
                      "x-order": 6
                    },
                    "kind": {
                      "description": "Image or video, derived by the server from `contentType`.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 7,
                      "type": "string",
                      "enum": [
                        "image",
                        "video"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetKindImage",
                        "MediaAssetKindVideo"
                      ]
                    },
                    "contentType": {
                      "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_type"
                      },
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "image/png",
                        "image/jpeg",
                        "image/gif",
                        "image/webp",
                        "image/heic",
                        "video/mp4",
                        "video/quicktime",
                        "video/webm"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetContentTypeImagePng",
                        "MediaAssetContentTypeImageJpeg",
                        "MediaAssetContentTypeImageGif",
                        "MediaAssetContentTypeImageWebp",
                        "MediaAssetContentTypeImageHeic",
                        "MediaAssetContentTypeVideoMp4",
                        "MediaAssetContentTypeVideoQuicktime",
                        "MediaAssetContentTypeVideoWebm"
                      ]
                    },
                    "bytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                      "minimum": 1,
                      "maximum": 5368709120,
                      "x-oapi-codegen-extra-tags": {
                        "db": "bytes"
                      },
                      "x-order": 9
                    },
                    "sha256": {
                      "type": "string",
                      "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                      "minLength": 64,
                      "maxLength": 64,
                      "pattern": "^[0-9a-f]{64}$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "sha256"
                      },
                      "x-order": 10
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      },
                      "x-order": 11
                    },
                    "locationStripped": {
                      "type": "boolean",
                      "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "location_stripped"
                      },
                      "x-order": 12
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                      "enum": [
                        "pending",
                        "ready",
                        "rejected",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetStatusPending",
                        "MediaAssetStatusReady",
                        "MediaAssetStatusRejected",
                        "MediaAssetStatusExpired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 13
                    },
                    "rejectionReason": {
                      "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "rejection_reason",
                        "json": "rejectionReason,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "missing",
                        "size",
                        "type",
                        "checksum"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetRejectionReasonMissing",
                        "MediaAssetRejectionReasonSize",
                        "MediaAssetRejectionReasonType",
                        "MediaAssetRejectionReasonChecksum"
                      ]
                    },
                    "retainUntil": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retain_until"
                      },
                      "x-order": 15
                    },
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "completed_at"
                      },
                      "x-order": 16
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 17
                    },
                    "createdAt": {
                      "description": "Timestamp of media asset creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last media asset modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 19,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 20
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 21
                    },
                    "contentItemId": {
                      "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                      "x-go-name": "ContentItemID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_item_id",
                        "json": "contentItemId,omitempty"
                      },
                      "x-order": 22,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/{mediaAssetId}/copy": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Copy a media asset for another activity",
        "operationId": "copyMediaAsset",
        "description": "Makes a new `ready` `gdrive` asset that is a Drive copy of a `ready`\n`gdrive` asset, filed under `contentItemId`: the file is copied\ninside the person's My Drive, by Google, to\n`Blowhorn/activity/<contentItemId>/media/`, with no bytes passing\nthrough the client. The copy is made through the source asset's\nGoogle Drive connection, into that connection owner's My Drive:\nrefused with 404 when that connection is not the caller's own live\nGoogle Drive connection in the session organization, a deleted\nconnection included. An order that posts to several platforms makes\none activity, and one copy, per content item, so each further\nactivity calls this on the asset the first one used. The copy has its\nown `id`, `externalId` and retention; its type, size, `sha256`,\n`name` and `locationStripped` are the source's. The source is\nuntouched, whether it is a draft or filed under another item.\nRefused with 400 when `contentItemId` does not name a live content\nitem of the session organization, and when the source is `r2`.\nRefused with 404 when the source is not a live asset of the\norganization. Refused with 409 when the source is not `ready`, when\nits Drive file is gone, or when the copy would take the organization\npast `bytesLimit`. Answered 502 when Google Drive could not copy the\nfile. Takes the Create Content Item key. Not a hosted MCP tool: it\nwrites into the person's Drive.\n",
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for copying a media asset for another activity. Contains only client-settable fields.",
                "additionalProperties": false,
                "required": [
                  "contentItemId"
                ],
                "properties": {
                  "contentItemId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "ContentItemID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "contentItemId"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Media asset copied",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Media Asset Schema",
                  "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "backend",
                    "kind",
                    "contentType",
                    "bytes",
                    "sha256",
                    "locationStripped",
                    "status",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "backend": {
                      "description": "Where the bytes are stored (`r2` or `gdrive`).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "backend"
                      },
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "r2",
                        "gdrive"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetBackendR2",
                        "MediaAssetBackendGdrive"
                      ]
                    },
                    "connectionId": {
                      "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                      "x-go-name": "ConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_id",
                        "json": "connectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "externalId": {
                      "type": "string",
                      "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[A-Za-z0-9_-]+$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "external_id",
                        "json": "externalId,omitempty"
                      },
                      "x-order": 6
                    },
                    "kind": {
                      "description": "Image or video, derived by the server from `contentType`.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 7,
                      "type": "string",
                      "enum": [
                        "image",
                        "video"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetKindImage",
                        "MediaAssetKindVideo"
                      ]
                    },
                    "contentType": {
                      "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_type"
                      },
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "image/png",
                        "image/jpeg",
                        "image/gif",
                        "image/webp",
                        "image/heic",
                        "video/mp4",
                        "video/quicktime",
                        "video/webm"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetContentTypeImagePng",
                        "MediaAssetContentTypeImageJpeg",
                        "MediaAssetContentTypeImageGif",
                        "MediaAssetContentTypeImageWebp",
                        "MediaAssetContentTypeImageHeic",
                        "MediaAssetContentTypeVideoMp4",
                        "MediaAssetContentTypeVideoQuicktime",
                        "MediaAssetContentTypeVideoWebm"
                      ]
                    },
                    "bytes": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                      "minimum": 1,
                      "maximum": 5368709120,
                      "x-oapi-codegen-extra-tags": {
                        "db": "bytes"
                      },
                      "x-order": 9
                    },
                    "sha256": {
                      "type": "string",
                      "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                      "minLength": 64,
                      "maxLength": 64,
                      "pattern": "^[0-9a-f]{64}$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "sha256"
                      },
                      "x-order": 10
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      },
                      "x-order": 11
                    },
                    "locationStripped": {
                      "type": "boolean",
                      "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "location_stripped"
                      },
                      "x-order": 12
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                      "enum": [
                        "pending",
                        "ready",
                        "rejected",
                        "expired"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetStatusPending",
                        "MediaAssetStatusReady",
                        "MediaAssetStatusRejected",
                        "MediaAssetStatusExpired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 13
                    },
                    "rejectionReason": {
                      "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "rejection_reason",
                        "json": "rejectionReason,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "missing",
                        "size",
                        "type",
                        "checksum"
                      ],
                      "x-enum-varnames": [
                        "MediaAssetRejectionReasonMissing",
                        "MediaAssetRejectionReasonSize",
                        "MediaAssetRejectionReasonType",
                        "MediaAssetRejectionReasonChecksum"
                      ]
                    },
                    "retainUntil": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retain_until"
                      },
                      "x-order": 15
                    },
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "completed_at"
                      },
                      "x-order": 16
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 17
                    },
                    "createdAt": {
                      "description": "Timestamp of media asset creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last media asset modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 19,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 20
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 21
                    },
                    "contentItemId": {
                      "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                      "x-go-name": "ContentItemID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_item_id",
                        "json": "contentItemId,omitempty"
                      },
                      "x-order": 22,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/{mediaAssetId}/download": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Get a short-lived download URL for a media asset",
        "operationId": "getMediaAssetDownload",
        "description": "Mints a fresh download URL for a `ready` asset, valid for minutes.\nCall it just before the file is used and never store the answer: a\nscheduled post asks for a new URL when it runs. For `r2` the URL is\na signed URL on the provider's object storage; for `gdrive` it is a\nsigned `getMediaAssetContent` URL on the provider, which relays the\nbytes from the person's Drive so that no Google token leaves the\nprovider. A `pending`, `rejected` or `expired` asset is refused\nwith 409. The reader, the posting client that runs the post and\nnot an AI app, checks the downloaded bytes against `bytes` and\n`sha256` before using them.\n",
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset download",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`; the answer is a grant and must not be cached.",
                "schema": {
                  "type": "string",
                  "maxLength": 64
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A short-lived grant to move one file's bytes: send one request with `method` to `url` carrying exactly `headers`, before `expiresAt`. The URL is the only credential, it covers this one file, and it must be treated as a secret: never store it, log it or put it in a content item.\n",
                  "additionalProperties": false,
                  "required": [
                    "method",
                    "url",
                    "headers",
                    "expiresAt"
                  ],
                  "properties": {
                    "method": {
                      "type": "string",
                      "description": "HTTP method to use. `PUT` for an upload, `GET` for a download.",
                      "enum": [
                        "PUT",
                        "GET"
                      ],
                      "x-enum-casing-exempt": true,
                      "x-enum-varnames": [
                        "MediaAssetTransferMethodPut",
                        "MediaAssetTransferMethodGet"
                      ]
                    },
                    "url": {
                      "type": "string",
                      "format": "uri",
                      "description": "Absolute HTTPS URL to send the request to.",
                      "maxLength": 4096
                    },
                    "headers": {
                      "type": "object",
                      "description": "Headers the request must carry, verbatim (for an upload, at least `Content-Type`, and any integrity header the signature binds). Empty when none are needed. Never contains an authorization header.\n",
                      "additionalProperties": {
                        "type": "string",
                        "maxLength": 1024
                      },
                      "x-go-type": "map[string]string"
                    },
                    "expiresAt": {
                      "description": "Time the URL stops working.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "401": {
            "description": "Expired or missing session, or insufficient privilege",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              },
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
                  "required": [
                    "code",
                    "message",
                    "choices"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                      "enum": [
                        "organization_selection_required"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "choices": {
                      "type": "array",
                      "minItems": 2,
                      "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                      "items": {
                        "type": "object",
                        "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                        "required": [
                          "id",
                          "name",
                          "description"
                        ],
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "description": "Organization ID.",
                            "x-go-name": "ID"
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the organization."
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the organization."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/api/media-assets/{mediaAssetId}/content": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mediaAssets"
        ],
        "summary": "Download the bytes of a Drive-backed media asset",
        "operationId": "getMediaAssetContent",
        "description": "Streams the bytes of a `ready` `gdrive` asset from the person's\nGoogle Drive. This route is only ever reached through a URL that\n`getMediaAssetDownload` minted: it takes no session, and the\n`expires` and `signature` it carries are the whole grant, valid\nfor that one asset until `expires`. The response `Content-Type` is\nthe asset's `contentType`. A missing, altered or lapsed signature\nis refused with 403; an asset that was deleted, expired or is not\n`gdrive` since the URL was minted receives 404; a Drive file that\nwas removed, moved out of reach or whose grant was revoked is\nrefused with 502.\n",
        "security": [],
        "parameters": [
          {
            "name": "mediaAssetId",
            "in": "path",
            "description": "Media asset ID",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          },
          {
            "name": "expires",
            "in": "query",
            "required": true,
            "description": "Time the grant lapses, in seconds since the Unix epoch.",
            "schema": {
              "type": "integer",
              "format": "int64",
              "minimum": 0
            }
          },
          {
            "name": "signature",
            "in": "query",
            "required": true,
            "description": "Server-computed signature over the asset ID and `expires`. Opaque to clients.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 512,
              "pattern": "^[A-Za-z0-9_-]+$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Media asset bytes",
            "content": {
              "application/octet-stream": {
                "schema": {
                  "type": "string",
                  "format": "binary"
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "404": {
            "description": "Result not found",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "429": {
            "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the caller must wait before retrying.",
                "required": true,
                "schema": {
                  "type": "integer",
                  "minimum": 1
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "502": {
            "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
                  "required": [
                    "error"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ]
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "planRequirement": {
                      "type": "object",
                      "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                      "required": [
                        "organizationId",
                        "currentPlans",
                        "eligiblePlans",
                        "upgradeRoles"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "organizationId": {
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OrganizationID",
                          "description": "The organization whose plan was checked, the acting organization of the call."
                        },
                        "feature": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                        },
                        "featureTitle": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                        },
                        "currentPlans": {
                          "type": "array",
                          "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "eligiblePlans": {
                          "type": "array",
                          "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                        },
                        "upgradeRoles": {
                          "type": "array",
                          "minItems": 1,
                          "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                          "items": {
                            "type": "string",
                            "minLength": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "responses": {
      "400": {
        "description": "Invalid request body or request param",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          }
        }
      },
      "403": {
        "description": "Forbidden",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          }
        }
      },
      "404": {
        "description": "Result not found",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          }
        }
      },
      "409": {
        "description": "Conflict - the asset is not in a status the operation accepts, the uploaded bytes did not match the declared size, type or SHA-256 (or nothing was uploaded), or the asset would take the organization past its storage limit. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          },
          "application/json": {
            "schema": {
              "type": "object",
              "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
              "required": [
                "code",
                "message",
                "choices"
              ],
              "additionalProperties": false,
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                  "enum": [
                    "organization_selection_required"
                  ]
                },
                "message": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                },
                "choices": {
                  "type": "array",
                  "minItems": 2,
                  "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                  "items": {
                    "type": "object",
                    "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                    "required": [
                      "id",
                      "name",
                      "description"
                    ],
                    "additionalProperties": false,
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        },
                        "description": "Organization ID.",
                        "x-go-name": "ID"
                      },
                      "name": {
                        "type": "string",
                        "description": "Name of the organization."
                      },
                      "description": {
                        "type": "string",
                        "description": "Description of the organization."
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "500": {
        "description": "Internal server error",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          }
        }
      },
      "MediaAssetImportRefused": {
        "description": "Unprocessable - the file cannot be imported, and `code` says why (`MediaAssetImportRefusal`). Nothing is copied or recorded.\n",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Body of the 422 `importMediaAsset` answers when it refuses a file by name.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Why `importMediaAsset` cannot copy a file: `notShared` (the file is not shared with Blowhorn: open the Picker on it with `createMediaAssetPickerSession` and its `fileIds`), `copyDisabled` (the file's owner turned off copying for readers) or `notMedia` (the file is not an image or a video).\n",
                  "enum": [
                    "notShared",
                    "copyDisabled",
                    "notMedia"
                  ],
                  "x-enum-casing-exempt": true,
                  "x-enum-varnames": [
                    "MediaAssetImportRefusalCodeNotShared",
                    "MediaAssetImportRefusalCodeCopyDisabled",
                    "MediaAssetImportRefusalCodeNotMedia"
                  ]
                },
                "message": {
                  "type": "string",
                  "description": "A sentence a person can read, naming the file's problem and what to do about it.",
                  "maxLength": 1024
                }
              }
            }
          }
        }
      },
      "OrganizationSelectionRequired": {
        "description": "Conflict - the call needs an organization, none was named, and more than one of the caller's organizations qualifies. Pass one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). The body's `code` is `organization_selection_required`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "The call needs an acting organization, the caller named none, and more than one of the caller's live organizations qualifies. Nothing was done by this request. Repeat it naming one of `choices` as `X-Current-Orgid` (the `organizationId` tool argument).",
              "required": [
                "code",
                "message",
                "choices"
              ],
              "additionalProperties": false,
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. Always `organization_selection_required` for this body.",
                  "enum": [
                    "organization_selection_required"
                  ]
                },
                "message": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                },
                "choices": {
                  "type": "array",
                  "minItems": 2,
                  "description": "The caller's own live organizations the call could act in. Pass one `id` as `X-Current-Orgid`.",
                  "items": {
                    "type": "object",
                    "description": "An organization the call could act in. Same fields as AvailableOrganization.",
                    "required": [
                      "id",
                      "name",
                      "description"
                    ],
                    "additionalProperties": false,
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        },
                        "description": "Organization ID.",
                        "x-go-name": "ID"
                      },
                      "name": {
                        "type": "string",
                        "description": "Name of the organization."
                      },
                      "description": {
                        "type": "string",
                        "description": "Description of the organization."
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "MeshkitError401": {
        "description": "Expired or missing session, or insufficient privilege",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
              "required": [
                "error"
              ],
              "additionalProperties": false,
              "properties": {
                "error": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                },
                "code": {
                  "type": "string",
                  "minLength": 1,
                  "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                },
                "severity": {
                  "type": "string",
                  "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                  "enum": [
                    "emergency",
                    "alert",
                    "critical",
                    "fatal"
                  ]
                },
                "probableCause": {
                  "type": "array",
                  "description": "MeshKit's probable causes of the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "suggestedRemediation": {
                  "type": "array",
                  "description": "MeshKit's suggested remediations for the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "planRequirement": {
                  "type": "object",
                  "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                  "required": [
                    "organizationId",
                    "currentPlans",
                    "eligiblePlans",
                    "upgradeRoles"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "organizationId": {
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrganizationID",
                      "description": "The organization whose plan was checked, the acting organization of the call."
                    },
                    "feature": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                    },
                    "featureTitle": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                    },
                    "currentPlans": {
                      "type": "array",
                      "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "eligiblePlans": {
                      "type": "array",
                      "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "upgradeUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                    },
                    "upgradeRoles": {
                      "type": "array",
                      "minItems": 1,
                      "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "MeshkitError429": {
        "description": "Too many requests - the caller exceeded the server's per-user request rate for this route family. Wait the number of seconds in `Retry-After` before retrying.",
        "headers": {
          "Retry-After": {
            "description": "Number of seconds the caller must wait before retrying.",
            "required": true,
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          }
        },
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
              "required": [
                "error"
              ],
              "additionalProperties": false,
              "properties": {
                "error": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                },
                "code": {
                  "type": "string",
                  "minLength": 1,
                  "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                },
                "severity": {
                  "type": "string",
                  "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                  "enum": [
                    "emergency",
                    "alert",
                    "critical",
                    "fatal"
                  ]
                },
                "probableCause": {
                  "type": "array",
                  "description": "MeshKit's probable causes of the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "suggestedRemediation": {
                  "type": "array",
                  "description": "MeshKit's suggested remediations for the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "planRequirement": {
                  "type": "object",
                  "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                  "required": [
                    "organizationId",
                    "currentPlans",
                    "eligiblePlans",
                    "upgradeRoles"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "organizationId": {
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrganizationID",
                      "description": "The organization whose plan was checked, the acting organization of the call."
                    },
                    "feature": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                    },
                    "featureTitle": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                    },
                    "currentPlans": {
                      "type": "array",
                      "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "eligiblePlans": {
                      "type": "array",
                      "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "upgradeUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                    },
                    "upgradeRoles": {
                      "type": "array",
                      "minItems": 1,
                      "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "MeshkitError502": {
        "description": "Bad gateway - an upstream service the operation depends on could not be reached or rejected the request",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
              "required": [
                "error"
              ],
              "additionalProperties": false,
              "properties": {
                "error": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                },
                "code": {
                  "type": "string",
                  "minLength": 1,
                  "description": "MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g. `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit error."
                },
                "severity": {
                  "type": "string",
                  "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                  "enum": [
                    "emergency",
                    "alert",
                    "critical",
                    "fatal"
                  ]
                },
                "probableCause": {
                  "type": "array",
                  "description": "MeshKit's probable causes of the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "suggestedRemediation": {
                  "type": "array",
                  "description": "MeshKit's suggested remediations for the error.",
                  "items": {
                    "type": "string"
                  }
                },
                "planRequirement": {
                  "type": "object",
                  "description": "The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is on one of `eligiblePlans`.",
                  "required": [
                    "organizationId",
                    "currentPlans",
                    "eligiblePlans",
                    "upgradeRoles"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "organizationId": {
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrganizationID",
                      "description": "The organization whose plan was checked, the acting organization of the call."
                    },
                    "feature": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call needs a plan by name rather than a feature."
                    },
                    "featureTitle": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a sentence a person reads. Present exactly when `feature` is."
                    },
                    "currentPlans": {
                      "type": "array",
                      "description": "The names of the plans the organization's active or trialing subscriptions are on. Empty when the organization has no such subscription.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "eligiblePlans": {
                      "type": "array",
                      "description": "The names of the plans that include what the call needs. Empty when no plan offered today includes it.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "upgradeUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Where a person changes the organization's plan: the provider's plans page, taken from the provider's configuration and never built from the request's host. Absent when the provider configures none."
                    },
                    "upgradeRoles": {
                      "type": "array",
                      "minItems": 1,
                      "description": "The organization roles whose members may change the plan, for example `Organization Admin`. A caller in none of them asks a person who is.",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "parameters": {
      "currentOrgId": {
        "name": "X-Current-Orgid",
        "in": "header",
        "required": false,
        "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource, except on `getWorkspaces` and `getWorkspaceById`, which answer 403 (`MeshkitError403`) uniformly whether the organization exists or not. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
        "schema": {
          "type": "string",
          "minLength": 36,
          "maxLength": 36,
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
        }
      },
      "mediaAssetId": {
        "name": "mediaAssetId",
        "in": "path",
        "description": "Media asset ID",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid",
          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          }
        }
      },
      "pickerSessionId": {
        "name": "pickerSessionId",
        "in": "path",
        "description": "Picker session ID",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid",
          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          }
        }
      },
      "page": {
        "name": "page",
        "in": "query",
        "description": "Get responses by page",
        "schema": {
          "type": "integer",
          "minimum": 0
        }
      },
      "pageSize": {
        "name": "pageSize",
        "in": "query",
        "description": "Number of items per page.",
        "schema": {
          "type": "integer",
          "minimum": 1
        }
      },
      "search": {
        "name": "search",
        "in": "query",
        "description": "Get responses that match search param value",
        "schema": {
          "type": "string"
        }
      },
      "order": {
        "name": "order",
        "in": "query",
        "description": "Get ordered responses",
        "schema": {
          "type": "string"
        }
      }
    },
    "schemas": {
      "MediaAsset": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Media Asset Schema",
        "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "backend",
          "kind",
          "contentType",
          "bytes",
          "sha256",
          "locationStripped",
          "status",
          "expiresAt",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
            "x-oapi-codegen-extra-tags": {
              "db": "id"
            },
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "organizationId": {
            "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id"
            },
            "x-order": 2,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdBy": {
            "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
            "x-go-name": "CreatedBy",
            "x-oapi-codegen-extra-tags": {
              "db": "created_by",
              "json": "createdBy,omitempty"
            },
            "x-order": 3,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "backend": {
            "description": "Where the bytes are stored (`r2` or `gdrive`).",
            "x-oapi-codegen-extra-tags": {
              "db": "backend"
            },
            "x-order": 4,
            "type": "string",
            "enum": [
              "r2",
              "gdrive"
            ],
            "x-enum-varnames": [
              "MediaAssetBackendR2",
              "MediaAssetBackendGdrive"
            ]
          },
          "connectionId": {
            "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "db": "connection_id",
              "json": "connectionId,omitempty"
            },
            "x-order": 5,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "externalId": {
            "type": "string",
            "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
            "x-id-format": "external",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[A-Za-z0-9_-]+$",
            "x-oapi-codegen-extra-tags": {
              "db": "external_id",
              "json": "externalId,omitempty"
            },
            "x-order": 6
          },
          "kind": {
            "description": "Image or video, derived by the server from `contentType`.",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 7,
            "type": "string",
            "enum": [
              "image",
              "video"
            ],
            "x-enum-varnames": [
              "MediaAssetKindImage",
              "MediaAssetKindVideo"
            ]
          },
          "contentType": {
            "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_type"
            },
            "x-order": 8,
            "type": "string",
            "enum": [
              "image/png",
              "image/jpeg",
              "image/gif",
              "image/webp",
              "image/heic",
              "video/mp4",
              "video/quicktime",
              "video/webm"
            ],
            "x-enum-varnames": [
              "MediaAssetContentTypeImagePng",
              "MediaAssetContentTypeImageJpeg",
              "MediaAssetContentTypeImageGif",
              "MediaAssetContentTypeImageWebp",
              "MediaAssetContentTypeImageHeic",
              "MediaAssetContentTypeVideoMp4",
              "MediaAssetContentTypeVideoQuicktime",
              "MediaAssetContentTypeVideoWebm"
            ]
          },
          "bytes": {
            "type": "integer",
            "format": "int64",
            "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
            "minimum": 1,
            "maximum": 5368709120,
            "x-oapi-codegen-extra-tags": {
              "db": "bytes"
            },
            "x-order": 9
          },
          "sha256": {
            "type": "string",
            "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
            "minLength": 64,
            "maxLength": 64,
            "pattern": "^[0-9a-f]{64}$",
            "x-oapi-codegen-extra-tags": {
              "db": "sha256"
            },
            "x-order": 10
          },
          "name": {
            "type": "string",
            "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name,omitempty"
            },
            "x-order": 11
          },
          "locationStripped": {
            "type": "boolean",
            "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "location_stripped"
            },
            "x-order": 12
          },
          "status": {
            "type": "string",
            "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
            "enum": [
              "pending",
              "ready",
              "rejected",
              "expired"
            ],
            "x-enum-varnames": [
              "MediaAssetStatusPending",
              "MediaAssetStatusReady",
              "MediaAssetStatusRejected",
              "MediaAssetStatusExpired"
            ],
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "x-order": 13
          },
          "rejectionReason": {
            "description": "Why the upload was rejected. Set only on a `rejected` asset.",
            "x-oapi-codegen-extra-tags": {
              "db": "rejection_reason",
              "json": "rejectionReason,omitempty"
            },
            "x-order": 14,
            "type": "string",
            "enum": [
              "missing",
              "size",
              "type",
              "checksum"
            ],
            "x-enum-varnames": [
              "MediaAssetRejectionReasonMissing",
              "MediaAssetRejectionReasonSize",
              "MediaAssetRejectionReasonType",
              "MediaAssetRejectionReasonChecksum"
            ]
          },
          "retainUntil": {
            "type": "string",
            "format": "date-time",
            "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "retain_until"
            },
            "x-order": 15
          },
          "completedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "completed_at"
            },
            "x-order": 16
          },
          "expiresAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "expires_at"
            },
            "x-order": 17
          },
          "createdAt": {
            "description": "Timestamp of media asset creation.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 18,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of last media asset modification.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 19,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-order": 20
          },
          "createdByClient": {
            "type": "string",
            "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "created_by_client",
              "json": "createdByClient,omitempty"
            },
            "x-order": 21
          },
          "contentItemId": {
            "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
            "x-go-name": "ContentItemID",
            "x-oapi-codegen-extra-tags": {
              "db": "content_item_id",
              "json": "contentItemId,omitempty"
            },
            "x-order": 22,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          }
        }
      },
      "MediaAssetBackend": {
        "type": "string",
        "description": "Where the asset's bytes are stored. `r2` is the provider's own private object storage; `gdrive` is the uploading person's Google Drive, reached through their Google Drive connection. Neither is a default: a provider states the ones it serves in `MediaAssetQuota.backends`, and a create names one of them. A reader never branches on it: `getMediaAssetDownload` answers the same shape for both.\n",
        "enum": [
          "r2",
          "gdrive"
        ],
        "x-enum-varnames": [
          "MediaAssetBackendR2",
          "MediaAssetBackendGdrive"
        ]
      },
      "MediaAssetKind": {
        "type": "string",
        "description": "Whether the asset is an image or a video. Derived by the server from `contentType`.",
        "enum": [
          "image",
          "video"
        ],
        "x-enum-varnames": [
          "MediaAssetKindImage",
          "MediaAssetKindVideo"
        ]
      },
      "MediaAssetContentType": {
        "type": "string",
        "description": "Media type of the file, from a closed allowlist. The server sniffs the stored bytes on completion and rejects an upload whose real type differs. A provider may accept fewer types than this list (`MediaAssetQuota.contentTypes`).\n",
        "enum": [
          "image/png",
          "image/jpeg",
          "image/gif",
          "image/webp",
          "image/heic",
          "video/mp4",
          "video/quicktime",
          "video/webm"
        ],
        "x-enum-varnames": [
          "MediaAssetContentTypeImagePng",
          "MediaAssetContentTypeImageJpeg",
          "MediaAssetContentTypeImageGif",
          "MediaAssetContentTypeImageWebp",
          "MediaAssetContentTypeImageHeic",
          "MediaAssetContentTypeVideoMp4",
          "MediaAssetContentTypeVideoQuicktime",
          "MediaAssetContentTypeVideoWebm"
        ]
      },
      "MediaAssetStatus": {
        "type": "string",
        "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
        "enum": [
          "pending",
          "ready",
          "rejected",
          "expired"
        ],
        "x-enum-varnames": [
          "MediaAssetStatusPending",
          "MediaAssetStatusReady",
          "MediaAssetStatusRejected",
          "MediaAssetStatusExpired"
        ]
      },
      "MediaAssetRejectionReason": {
        "type": "string",
        "description": "Why `completeMediaAsset` rejected the upload: `missing` when an upload that had been stored is gone at completion (an upload not stored yet is not rejected: the completion answers 409 and the asset stays `pending`), `size` when their size differs from `bytes`, `type` when the sniffed type differs from `contentType`, `checksum` when their SHA-256 differs from `sha256`. Set only on a `rejected` asset.\n",
        "enum": [
          "missing",
          "size",
          "type",
          "checksum"
        ],
        "x-enum-varnames": [
          "MediaAssetRejectionReasonMissing",
          "MediaAssetRejectionReasonSize",
          "MediaAssetRejectionReasonType",
          "MediaAssetRejectionReasonChecksum"
        ]
      },
      "MediaAssetPayload": {
        "type": "object",
        "description": "Payload for creating a media asset. Contains only client-settable\nfields; the owning `organizationId` and `createdBy` (from the\nsession), `kind` (derived from `contentType`), `status`,\n`rejectionReason`, `externalId`, `completedAt`, `expiresAt` and the\ntimestamps are server-owned and not accepted.\n",
        "additionalProperties": false,
        "required": [
          "contentType",
          "bytes",
          "sha256",
          "locationStripped",
          "backend"
        ],
        "properties": {
          "contentType": {
            "type": "string",
            "description": "Media type of the file, from a closed allowlist. The server sniffs the stored bytes on completion and rejects an upload whose real type differs. A provider may accept fewer types than this list (`MediaAssetQuota.contentTypes`).\n",
            "enum": [
              "image/png",
              "image/jpeg",
              "image/gif",
              "image/webp",
              "image/heic",
              "video/mp4",
              "video/quicktime",
              "video/webm"
            ],
            "x-enum-varnames": [
              "MediaAssetContentTypeImagePng",
              "MediaAssetContentTypeImageJpeg",
              "MediaAssetContentTypeImageGif",
              "MediaAssetContentTypeImageWebp",
              "MediaAssetContentTypeImageHeic",
              "MediaAssetContentTypeVideoMp4",
              "MediaAssetContentTypeVideoQuicktime",
              "MediaAssetContentTypeVideoWebm"
            ]
          },
          "bytes": {
            "type": "integer",
            "format": "int64",
            "description": "Size of the file in bytes. Must not exceed the quota's limit for its kind.",
            "minimum": 1,
            "maximum": 5368709120
          },
          "sha256": {
            "type": "string",
            "description": "Lowercase hex SHA-256 of the exact bytes that will be uploaded.",
            "minLength": 64,
            "maxLength": 64,
            "pattern": "^[0-9a-f]{64}$"
          },
          "name": {
            "type": "string",
            "description": "Display name of the file, typically its original file name.",
            "minLength": 1,
            "maxLength": 255
          },
          "locationStripped": {
            "type": "boolean",
            "description": "Whether the client removed location metadata (EXIF and XMP GPS, maker notes, device serial numbers) from the file before hashing and uploading it. Recorded as sent.\n"
          },
          "backend": {
            "description": "Where to store the file. Required, with no default: the client picks one of the backends `getMediaAssetQuota` lists in `backends`, and a create naming any other answers `400`.\n",
            "type": "string",
            "enum": [
              "r2",
              "gdrive"
            ],
            "x-enum-varnames": [
              "MediaAssetBackendR2",
              "MediaAssetBackendGdrive"
            ]
          },
          "connectionId": {
            "description": "The caller's own live Google Drive connection in the session organization. Optional with `backend` `gdrive`: omitted, the server uses the caller's single live Google Drive connection in the session organization (404 when there is none, 400 asking for `connectionId` when there is more than one). Refused with 400 when `backend` is `r2`.\n",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "json": "connectionId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "contentItemId": {
            "description": "The content item (the post, comment or repost) the file is for. With `backend` `gdrive` the file is stored in `Blowhorn/activity/<contentItemId>/media/` in the person's My Drive, beside the files imported for the same item; omitted, it goes in `Blowhorn/drafts/` until a content item write names it. Refused with 400 when `backend` is `r2`, and when it does not name a live content item of the session organization (the check `mediaAssetIds` gets); no folder is made for it.\n",
            "x-go-name": "ContentItemID",
            "x-oapi-codegen-extra-tags": {
              "json": "contentItemId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "retainUntil": {
            "type": "string",
            "format": "date-time",
            "description": "Time the asset must stay downloadable until, for example a little after the post that uses it is scheduled. Omitted, the organization's default retention applies from completion.\n"
          }
        }
      },
      "MediaAssetImportPayload": {
        "type": "object",
        "description": "Payload for making a `ready` asset from a Google Drive file the\nperson picked, or one the Google Drive connection can already read.\nContains only client-settable fields: the type, size, hash and name\nare read from the file by the server.\n",
        "additionalProperties": false,
        "required": [
          "driveFileId"
        ],
        "properties": {
          "pickerSessionId": {
            "description": "The Picker session in which the person picked the file. Its status must be `picked`. Omitted, the server reads the file through the caller's Google Drive connection and refuses by name (422) one it cannot read or copy.\n",
            "x-go-name": "PickerSessionID",
            "x-oapi-codegen-extra-tags": {
              "json": "pickerSessionId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "driveFileId": {
            "description": "Google Drive file ID: one of the session's `pickedFiles` when `pickerSessionId` is sent, otherwise any file the connection can read.\n",
            "x-go-name": "DriveFileID",
            "x-oapi-codegen-extra-tags": {
              "json": "driveFileId"
            },
            "type": "string",
            "x-id-format": "external",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[A-Za-z0-9_-]+$"
          },
          "connectionId": {
            "description": "The caller's own live Google Drive connection in the session organization. With no `pickerSessionId` it selects the connection the server reads through: omitted, the server uses the caller's single live Google Drive connection (404 when there is none, 400 asking for `connectionId` when there is more than one). With a session it must be the session's connection, else 400.\n",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "json": "connectionId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "contentItemId": {
            "description": "The content item (the post, comment or repost) the media is for. The server copies the file into `Blowhorn/activity/<contentItemId>/media/` in the person's My Drive; omitted, the copy goes in `Blowhorn/drafts/` until a content item write names it. Refused with 400 when it does not name a live content item of the session organization (the check `mediaAssetIds` gets); no folder is made for it.\n",
            "x-go-name": "ContentItemID",
            "x-oapi-codegen-extra-tags": {
              "json": "contentItemId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "retainUntil": {
            "type": "string",
            "format": "date-time",
            "description": "Time the asset must stay usable until, for example a little after the post that uses it is scheduled. Omitted, the organization's default retention applies from the import.\n"
          }
        }
      },
      "MediaAssetDriveFileId": {
        "type": "string",
        "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
        "x-id-format": "external",
        "minLength": 1,
        "maxLength": 255,
        "pattern": "^[A-Za-z0-9_-]+$"
      },
      "MediaAssetImportRefusalCode": {
        "type": "string",
        "description": "Why `importMediaAsset` cannot copy a file: `notShared` (the file is not shared with Blowhorn: open the Picker on it with `createMediaAssetPickerSession` and its `fileIds`), `copyDisabled` (the file's owner turned off copying for readers) or `notMedia` (the file is not an image or a video).\n",
        "enum": [
          "notShared",
          "copyDisabled",
          "notMedia"
        ],
        "x-enum-casing-exempt": true,
        "x-enum-varnames": [
          "MediaAssetImportRefusalCodeNotShared",
          "MediaAssetImportRefusalCodeCopyDisabled",
          "MediaAssetImportRefusalCodeNotMedia"
        ]
      },
      "MediaAssetImportRefusal": {
        "type": "object",
        "description": "Body of the 422 `importMediaAsset` answers when it refuses a file by name.",
        "additionalProperties": false,
        "required": [
          "code",
          "message"
        ],
        "properties": {
          "code": {
            "type": "string",
            "description": "Why `importMediaAsset` cannot copy a file: `notShared` (the file is not shared with Blowhorn: open the Picker on it with `createMediaAssetPickerSession` and its `fileIds`), `copyDisabled` (the file's owner turned off copying for readers) or `notMedia` (the file is not an image or a video).\n",
            "enum": [
              "notShared",
              "copyDisabled",
              "notMedia"
            ],
            "x-enum-casing-exempt": true,
            "x-enum-varnames": [
              "MediaAssetImportRefusalCodeNotShared",
              "MediaAssetImportRefusalCodeCopyDisabled",
              "MediaAssetImportRefusalCodeNotMedia"
            ]
          },
          "message": {
            "type": "string",
            "description": "A sentence a person can read, naming the file's problem and what to do about it.",
            "maxLength": 1024
          }
        }
      },
      "MediaAssetCopyPayload": {
        "type": "object",
        "description": "Payload for copying a media asset for another activity. Contains only client-settable fields.",
        "additionalProperties": false,
        "required": [
          "contentItemId"
        ],
        "properties": {
          "contentItemId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ContentItemID",
            "x-oapi-codegen-extra-tags": {
              "json": "contentItemId"
            }
          }
        }
      },
      "MediaAssetRemoval": {
        "type": "string",
        "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
        "enum": [
          "rightAfter",
          "after30Days",
          "never"
        ],
        "x-enum-casing-exempt": true,
        "x-enum-varnames": [
          "MediaAssetRemovalRightAfter",
          "MediaAssetRemovalAfter30Days",
          "MediaAssetRemovalNever"
        ]
      },
      "MediaAssetSettings": {
        "type": "object",
        "description": "The organization's media settings. An organization that never set `removeMediaAfterPosting` reads `after30Days`.\n",
        "additionalProperties": false,
        "required": [
          "removeMediaAfterPosting"
        ],
        "properties": {
          "removeMediaAfterPosting": {
            "type": "string",
            "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
            "enum": [
              "rightAfter",
              "after30Days",
              "never"
            ],
            "x-enum-casing-exempt": true,
            "x-enum-varnames": [
              "MediaAssetRemovalRightAfter",
              "MediaAssetRemovalAfter30Days",
              "MediaAssetRemovalNever"
            ]
          }
        }
      },
      "MediaAssetSettingsPayload": {
        "type": "object",
        "description": "Payload for changing the organization's media settings. Contains only client-settable fields.",
        "additionalProperties": false,
        "required": [
          "removeMediaAfterPosting"
        ],
        "properties": {
          "removeMediaAfterPosting": {
            "type": "string",
            "description": "When Blowhorn removes its copy of a post's media once the content item is written back as posted: `rightAfter` removes it at once, `after30Days` sets `expiresAt` to the posting time plus 30 days and `never` keeps it with no expiry. Removal moves a `gdrive` copy to Drive trash.\n",
            "enum": [
              "rightAfter",
              "after30Days",
              "never"
            ],
            "x-enum-casing-exempt": true,
            "x-enum-varnames": [
              "MediaAssetRemovalRightAfter",
              "MediaAssetRemovalAfter30Days",
              "MediaAssetRemovalNever"
            ]
          }
        }
      },
      "MediaAssetPickerSessionStatus": {
        "type": "string",
        "description": "Lifecycle of a Picker session. `pending` until the person confirms or cancels the pick; `picked` once they confirmed and `pickedFiles` holds their files; `canceled` when they closed the Picker; `expired` once `expiresAt` passed. Evaluated when the session is read.\n",
        "enum": [
          "pending",
          "picked",
          "canceled",
          "expired"
        ],
        "x-enum-varnames": [
          "MediaAssetPickerSessionStatusPending",
          "MediaAssetPickerSessionStatusPicked",
          "MediaAssetPickerSessionStatusCanceled",
          "MediaAssetPickerSessionStatusExpired"
        ]
      },
      "MediaAssetPickerSessionPayload": {
        "type": "object",
        "description": "Payload for starting a Picker session. Contains only client-settable fields.",
        "additionalProperties": false,
        "properties": {
          "connectionId": {
            "description": "The caller's own live Google Drive connection in the session organization. Omitted, the server uses the caller's single live Google Drive connection (404 when there is none, 400 asking for `connectionId` when there is more than one).\n",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "json": "connectionId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "includeSharedDrives": {
            "type": "boolean",
            "default": true,
            "description": "Whether the person may also pick files from shared drives. `false` limits the Picker to My Drive."
          },
          "fileIds": {
            "type": "array",
            "description": "Drive files the Picker opens on (Google's `DocsView.setFileIds`), so the person finds and picks them with one click: the way to let the connection read a file `importMediaAsset` refused as `notShared`. The pick is not limited to them. Omitted or empty, the Picker opens on the person's Drive as before.\n",
            "maxItems": 100,
            "items": {
              "type": "string",
              "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
              "x-id-format": "external",
              "minLength": 1,
              "maxLength": 255,
              "pattern": "^[A-Za-z0-9_-]+$"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "fileIds,omitempty"
            }
          }
        }
      },
      "MediaAssetPickedFile": {
        "type": "object",
        "description": "One file the person picked in a Picker session, as Google Picker described it.",
        "additionalProperties": false,
        "required": [
          "driveFileId",
          "name",
          "contentType"
        ],
        "properties": {
          "driveFileId": {
            "type": "string",
            "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
            "x-id-format": "external",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[A-Za-z0-9_-]+$",
            "x-go-name": "DriveFileID",
            "x-oapi-codegen-extra-tags": {
              "json": "driveFileId"
            }
          },
          "name": {
            "type": "string",
            "description": "File name in Drive, shortened to 255 characters (keeping its extension) when Drive's is longer.",
            "minLength": 1,
            "maxLength": 255
          },
          "contentType": {
            "type": "string",
            "description": "Media type Google Drive reports. The import checks it against `MediaAssetQuota.contentTypes`; it can be one the provider refuses.",
            "minLength": 1,
            "maxLength": 255
          }
        }
      },
      "MediaAssetPickerSession": {
        "type": "object",
        "description": "One pick of Google Drive files by a person. The session belongs to the caller who started it. It carries no Google token: `pickerUrl` is the provider's own page, and the Google Drive connection stays on the server.\n",
        "additionalProperties": false,
        "required": [
          "id",
          "status",
          "pickerUrl",
          "includeSharedDrives",
          "pickedFiles",
          "expiresAt"
        ],
        "properties": {
          "id": {
            "description": "Server-generated Picker session ID.",
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "status": {
            "type": "string",
            "description": "Lifecycle of a Picker session. `pending` until the person confirms or cancels the pick; `picked` once they confirmed and `pickedFiles` holds their files; `canceled` when they closed the Picker; `expired` once `expiresAt` passed. Evaluated when the session is read.\n",
            "enum": [
              "pending",
              "picked",
              "canceled",
              "expired"
            ],
            "x-enum-varnames": [
              "MediaAssetPickerSessionStatusPending",
              "MediaAssetPickerSessionStatusPicked",
              "MediaAssetPickerSessionStatusCanceled",
              "MediaAssetPickerSessionStatusExpired"
            ]
          },
          "pickerUrl": {
            "type": "string",
            "format": "uri",
            "description": "Absolute HTTPS URL of the provider's Picker page for this session. The desktop app opens it in the system browser. It works for the signed-in person only until `expiresAt`; never log it or put it in a content item.\n",
            "maxLength": 4096
          },
          "connectionId": {
            "description": "The Google Drive connection the session picks through. Omitted when that connection was later deleted.",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "json": "connectionId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "includeSharedDrives": {
            "type": "boolean",
            "description": "Whether the Picker offers shared drives as well as My Drive."
          },
          "pickedFiles": {
            "type": "array",
            "description": "The files the person picked. Empty until `status` is `picked`.",
            "items": {
              "type": "object",
              "description": "One file the person picked in a Picker session, as Google Picker described it.",
              "additionalProperties": false,
              "required": [
                "driveFileId",
                "name",
                "contentType"
              ],
              "properties": {
                "driveFileId": {
                  "type": "string",
                  "description": "Identifier of a file in Google Drive, as Google Picker returns it.",
                  "x-id-format": "external",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[A-Za-z0-9_-]+$",
                  "x-go-name": "DriveFileID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "driveFileId"
                  }
                },
                "name": {
                  "type": "string",
                  "description": "File name in Drive, shortened to 255 characters (keeping its extension) when Drive's is longer.",
                  "minLength": 1,
                  "maxLength": 255
                },
                "contentType": {
                  "type": "string",
                  "description": "Media type Google Drive reports. The import checks it against `MediaAssetQuota.contentTypes`; it can be one the provider refuses.",
                  "minLength": 1,
                  "maxLength": 255
                }
              }
            },
            "maxItems": 100
          },
          "expiresAt": {
            "description": "Time the session stops working. After it the status reads `expired`.",
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "MediaAssetUpdatePayload": {
        "type": "object",
        "description": "Payload for changing how long a media asset is kept. Retention is the only field that changes after create.",
        "additionalProperties": false,
        "required": [
          "retainUntil"
        ],
        "properties": {
          "retainUntil": {
            "type": "string",
            "format": "date-time",
            "description": "New time the asset must stay downloadable until. Must be in the future and within `maxRetentionDays` from now."
          }
        }
      },
      "MediaAssetTransfer": {
        "type": "object",
        "description": "A short-lived grant to move one file's bytes: send one request with `method` to `url` carrying exactly `headers`, before `expiresAt`. The URL is the only credential, it covers this one file, and it must be treated as a secret: never store it, log it or put it in a content item.\n",
        "additionalProperties": false,
        "required": [
          "method",
          "url",
          "headers",
          "expiresAt"
        ],
        "properties": {
          "method": {
            "type": "string",
            "description": "HTTP method to use. `PUT` for an upload, `GET` for a download.",
            "enum": [
              "PUT",
              "GET"
            ],
            "x-enum-casing-exempt": true,
            "x-enum-varnames": [
              "MediaAssetTransferMethodPut",
              "MediaAssetTransferMethodGet"
            ]
          },
          "url": {
            "type": "string",
            "format": "uri",
            "description": "Absolute HTTPS URL to send the request to.",
            "maxLength": 4096
          },
          "headers": {
            "type": "object",
            "description": "Headers the request must carry, verbatim (for an upload, at least `Content-Type`, and any integrity header the signature binds). Empty when none are needed. Never contains an authorization header.\n",
            "additionalProperties": {
              "type": "string",
              "maxLength": 1024
            },
            "x-go-type": "map[string]string"
          },
          "expiresAt": {
            "description": "Time the URL stops working.",
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "MediaAssetUpload": {
        "type": "object",
        "description": "Answer to `createMediaAsset`: the new `pending` asset and the grant to upload its bytes.",
        "additionalProperties": false,
        "required": [
          "mediaAsset",
          "upload"
        ],
        "properties": {
          "mediaAsset": {
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Media Asset Schema",
            "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "organizationId",
              "backend",
              "kind",
              "contentType",
              "bytes",
              "sha256",
              "locationStripped",
              "status",
              "expiresAt",
              "createdAt",
              "updatedAt"
            ],
            "properties": {
              "id": {
                "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                "x-oapi-codegen-extra-tags": {
                  "db": "id"
                },
                "x-order": 1,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "organizationId": {
                "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                "x-go-name": "OrganizationID",
                "x-oapi-codegen-extra-tags": {
                  "db": "organization_id"
                },
                "x-order": 2,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "createdBy": {
                "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                "x-go-name": "CreatedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_by",
                  "json": "createdBy,omitempty"
                },
                "x-order": 3,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "backend": {
                "description": "Where the bytes are stored (`r2` or `gdrive`).",
                "x-oapi-codegen-extra-tags": {
                  "db": "backend"
                },
                "x-order": 4,
                "type": "string",
                "enum": [
                  "r2",
                  "gdrive"
                ],
                "x-enum-varnames": [
                  "MediaAssetBackendR2",
                  "MediaAssetBackendGdrive"
                ]
              },
              "connectionId": {
                "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                "x-go-name": "ConnectionID",
                "x-oapi-codegen-extra-tags": {
                  "db": "connection_id",
                  "json": "connectionId,omitempty"
                },
                "x-order": 5,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "externalId": {
                "type": "string",
                "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                "x-id-format": "external",
                "minLength": 1,
                "maxLength": 255,
                "pattern": "^[A-Za-z0-9_-]+$",
                "x-oapi-codegen-extra-tags": {
                  "db": "external_id",
                  "json": "externalId,omitempty"
                },
                "x-order": 6
              },
              "kind": {
                "description": "Image or video, derived by the server from `contentType`.",
                "x-oapi-codegen-extra-tags": {
                  "db": "kind"
                },
                "x-order": 7,
                "type": "string",
                "enum": [
                  "image",
                  "video"
                ],
                "x-enum-varnames": [
                  "MediaAssetKindImage",
                  "MediaAssetKindVideo"
                ]
              },
              "contentType": {
                "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                "x-oapi-codegen-extra-tags": {
                  "db": "content_type"
                },
                "x-order": 8,
                "type": "string",
                "enum": [
                  "image/png",
                  "image/jpeg",
                  "image/gif",
                  "image/webp",
                  "image/heic",
                  "video/mp4",
                  "video/quicktime",
                  "video/webm"
                ],
                "x-enum-varnames": [
                  "MediaAssetContentTypeImagePng",
                  "MediaAssetContentTypeImageJpeg",
                  "MediaAssetContentTypeImageGif",
                  "MediaAssetContentTypeImageWebp",
                  "MediaAssetContentTypeImageHeic",
                  "MediaAssetContentTypeVideoMp4",
                  "MediaAssetContentTypeVideoQuicktime",
                  "MediaAssetContentTypeVideoWebm"
                ]
              },
              "bytes": {
                "type": "integer",
                "format": "int64",
                "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                "minimum": 1,
                "maximum": 5368709120,
                "x-oapi-codegen-extra-tags": {
                  "db": "bytes"
                },
                "x-order": 9
              },
              "sha256": {
                "type": "string",
                "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                "minLength": 64,
                "maxLength": 64,
                "pattern": "^[0-9a-f]{64}$",
                "x-oapi-codegen-extra-tags": {
                  "db": "sha256"
                },
                "x-order": 10
              },
              "name": {
                "type": "string",
                "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                "minLength": 1,
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "name",
                  "json": "name,omitempty"
                },
                "x-order": 11
              },
              "locationStripped": {
                "type": "boolean",
                "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "location_stripped"
                },
                "x-order": 12
              },
              "status": {
                "type": "string",
                "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                "enum": [
                  "pending",
                  "ready",
                  "rejected",
                  "expired"
                ],
                "x-enum-varnames": [
                  "MediaAssetStatusPending",
                  "MediaAssetStatusReady",
                  "MediaAssetStatusRejected",
                  "MediaAssetStatusExpired"
                ],
                "x-oapi-codegen-extra-tags": {
                  "db": "status"
                },
                "x-order": 13
              },
              "rejectionReason": {
                "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                "x-oapi-codegen-extra-tags": {
                  "db": "rejection_reason",
                  "json": "rejectionReason,omitempty"
                },
                "x-order": 14,
                "type": "string",
                "enum": [
                  "missing",
                  "size",
                  "type",
                  "checksum"
                ],
                "x-enum-varnames": [
                  "MediaAssetRejectionReasonMissing",
                  "MediaAssetRejectionReasonSize",
                  "MediaAssetRejectionReasonType",
                  "MediaAssetRejectionReasonChecksum"
                ]
              },
              "retainUntil": {
                "type": "string",
                "format": "date-time",
                "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "retain_until"
                },
                "x-order": 15
              },
              "completedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "completed_at"
                },
                "x-order": 16
              },
              "expiresAt": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "expires_at"
                },
                "x-order": 17
              },
              "createdAt": {
                "description": "Timestamp of media asset creation.",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at"
                },
                "x-order": 18,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updatedAt": {
                "description": "Timestamp of last media asset modification.",
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at"
                },
                "x-order": 19,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "deletedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "json": "deletedAt,omitempty"
                },
                "x-order": 20
              },
              "createdByClient": {
                "type": "string",
                "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_by_client",
                  "json": "createdByClient,omitempty"
                },
                "x-order": 21
              },
              "contentItemId": {
                "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                "x-go-name": "ContentItemID",
                "x-oapi-codegen-extra-tags": {
                  "db": "content_item_id",
                  "json": "contentItemId,omitempty"
                },
                "x-order": 22,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            }
          },
          "upload": {
            "type": "object",
            "description": "A short-lived grant to move one file's bytes: send one request with `method` to `url` carrying exactly `headers`, before `expiresAt`. The URL is the only credential, it covers this one file, and it must be treated as a secret: never store it, log it or put it in a content item.\n",
            "additionalProperties": false,
            "required": [
              "method",
              "url",
              "headers",
              "expiresAt"
            ],
            "properties": {
              "method": {
                "type": "string",
                "description": "HTTP method to use. `PUT` for an upload, `GET` for a download.",
                "enum": [
                  "PUT",
                  "GET"
                ],
                "x-enum-casing-exempt": true,
                "x-enum-varnames": [
                  "MediaAssetTransferMethodPut",
                  "MediaAssetTransferMethodGet"
                ]
              },
              "url": {
                "type": "string",
                "format": "uri",
                "description": "Absolute HTTPS URL to send the request to.",
                "maxLength": 4096
              },
              "headers": {
                "type": "object",
                "description": "Headers the request must carry, verbatim (for an upload, at least `Content-Type`, and any integrity header the signature binds). Empty when none are needed. Never contains an authorization header.\n",
                "additionalProperties": {
                  "type": "string",
                  "maxLength": 1024
                },
                "x-go-type": "map[string]string"
              },
              "expiresAt": {
                "description": "Time the URL stops working.",
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            }
          }
        }
      },
      "MediaAssetQuota": {
        "type": "object",
        "description": "The media asset limits of the session organization and its current storage use.",
        "additionalProperties": false,
        "required": [
          "backends",
          "contentTypes",
          "maxImageBytes",
          "maxVideoBytes",
          "uploadWindowSeconds",
          "defaultRetentionDays",
          "maxRetentionDays",
          "bytesLimit",
          "bytesUsed",
          "driveConnections"
        ],
        "properties": {
          "backends": {
            "type": "array",
            "description": "Backends this provider serves for the organization, and the only statement of what it serves. A create must name one of them in `backend` (there is no default); naming another is refused with 400.\n",
            "items": {
              "type": "string",
              "description": "Where the asset's bytes are stored. `r2` is the provider's own private object storage; `gdrive` is the uploading person's Google Drive, reached through their Google Drive connection. Neither is a default: a provider states the ones it serves in `MediaAssetQuota.backends`, and a create names one of them. A reader never branches on it: `getMediaAssetDownload` answers the same shape for both.\n",
              "enum": [
                "r2",
                "gdrive"
              ],
              "x-enum-varnames": [
                "MediaAssetBackendR2",
                "MediaAssetBackendGdrive"
              ]
            }
          },
          "contentTypes": {
            "type": "array",
            "description": "Content types this provider accepts.",
            "items": {
              "type": "string",
              "description": "Media type of the file, from a closed allowlist. The server sniffs the stored bytes on completion and rejects an upload whose real type differs. A provider may accept fewer types than this list (`MediaAssetQuota.contentTypes`).\n",
              "enum": [
                "image/png",
                "image/jpeg",
                "image/gif",
                "image/webp",
                "image/heic",
                "video/mp4",
                "video/quicktime",
                "video/webm"
              ],
              "x-enum-varnames": [
                "MediaAssetContentTypeImagePng",
                "MediaAssetContentTypeImageJpeg",
                "MediaAssetContentTypeImageGif",
                "MediaAssetContentTypeImageWebp",
                "MediaAssetContentTypeImageHeic",
                "MediaAssetContentTypeVideoMp4",
                "MediaAssetContentTypeVideoQuicktime",
                "MediaAssetContentTypeVideoWebm"
              ]
            }
          },
          "maxImageBytes": {
            "type": "integer",
            "format": "int64",
            "description": "Largest image a create accepts, in bytes.",
            "minimum": 1,
            "maximum": 5368709120
          },
          "maxVideoBytes": {
            "type": "integer",
            "format": "int64",
            "description": "Largest video a create accepts, in bytes.",
            "minimum": 1,
            "maximum": 5368709120
          },
          "uploadWindowSeconds": {
            "type": "integer",
            "description": "How long a `pending` asset waits for its upload and completion before it expires, in seconds.",
            "minimum": 60,
            "maximum": 604800
          },
          "defaultRetentionDays": {
            "type": "integer",
            "description": "Days a `ready` asset is kept when no `retainUntil` was set, or when `retainUntil` is earlier than this clock for an asset an item named and released, and no unposted, unretracted content item names it, counted from the time it stopped being named (from `completedAt` for an asset never named, such as a drafts asset). An asset named by an unposted, unretracted content item is not on this clock.\n",
            "minimum": 1,
            "maximum": 3650
          },
          "maxRetentionDays": {
            "type": "integer",
            "description": "Furthest `retainUntil` may lie from now, in days.",
            "minimum": 1,
            "maximum": 3650
          },
          "bytesLimit": {
            "type": "integer",
            "format": "int64",
            "description": "Total bytes the organization's live `pending` and `ready` assets may hold. Null when the organization has no storage limit.",
            "minimum": 0,
            "nullable": true
          },
          "bytesUsed": {
            "type": "integer",
            "format": "int64",
            "description": "Total bytes of the organization's live `pending` and `ready` assets. Null when it could not be measured, which must be presented as unknown; a number, including 0, is a measurement.\n",
            "minimum": 0,
            "nullable": true
          },
          "driveConnections": {
            "type": "array",
            "description": "The caller's own live Google Drive connections in the session organization, server-set; empty when there are none. A client with only the content scopes reads it to pick a `connectionId` for a `gdrive` create when it holds more than one, without `connections:read`.\n",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "name"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "type": "string",
                  "description": "Display name of the Google Drive connection.",
                  "maxLength": 255
                }
              }
            }
          }
        }
      },
      "MediaAssetPage": {
        "type": "object",
        "description": "Paginated collection of media assets.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page.",
            "minimum": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "mediaAssets": {
            "type": "array",
            "items": {
              "x-go-type": "MediaAsset",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Media Asset Schema",
              "description": "Server-returned media asset: one image or video file an organization\nuploaded, or picked from their Google Drive, so that a content item can\npost it without a link. A content\nitem refers to an asset by its `id`, never by a URL; a short-lived\ndownload URL is minted only when the file is about to be used\n(`getMediaAssetDownload`) and is never stored.\nAn asset is created `pending` with a short-lived upload URL, becomes\n`ready` once `completeMediaAsset` has checked the stored bytes against\nthe declared size, type and SHA-256, or `rejected` when they do not\nmatch. An asset made by `importMediaAsset` from a picked Google Drive\nfile has no upload: it is created `ready`, with its type, size and\nSHA-256 read from the file. A `pending` asset that is never completed, and a `ready` asset\nwhose retention ended, read as `expired` from `expiresAt` on: expiry is\nevaluated when the asset is read, so an asset never reads `pending` or\n`ready` past its `expiresAt`.\nA `gdrive` asset is a copy Blowhorn owns in the Drive connection owner's\nMy Drive, in `Blowhorn/drafts/` while no content item names it, and in\n`Blowhorn/activity/<content item id>/media/` once one does: at once when\nthe create, import or copy names it, or when a later content item write\ndoes. While an unposted,\nunretracted content item names it, the asset does not expire\n(`expiresAt` is null). Once the item is written back as posted, the\norganization's `removeMediaAfterPosting` setting applies. An asset that\nno unposted, unretracted item names lapses `defaultRetentionDays` after it stopped being named; an asset no item ever named lapses at its `retainUntil` when set, otherwise `defaultRetentionDays` after `completedAt`; for an asset an item named and released, `retainUntil` can only lengthen the stay. An\nasset dropped from an item's `mediaAssetIds` by a caller who holds Delete\nContent Item is deleted at once: no versions are kept; for any other\ncaller it is unfiled, its copy moving back to `Blowhorn/drafts/`, and lapses on the clock above. A drop, or a post under `rightAfter`, removes an asset only when no\nother unposted, unretracted item still names it. Deleting or expiring a `gdrive` asset moves Blowhorn's copy to Drive\ntrash; the person's original is never touched.\nNo field carries a storage credential, a bucket name, an object key or a\nsigned URL. The bytes live in the backend `backend` names, under a\nlocation only the server knows.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "backend",
                "kind",
                "contentType",
                "bytes",
                "sha256",
                "locationStripped",
                "status",
                "expiresAt",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "description": "Server-generated media asset ID. Reveals nothing about the file or where it is stored.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
                  },
                  "x-order": 1,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "organizationId": {
                  "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 2,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdBy": {
                  "description": "ID of the user whose session created the asset. Derived from the authenticated session, never client-settable. Omitted when that user was later purged.\n",
                  "x-go-name": "CreatedBy",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_by",
                    "json": "createdBy,omitempty"
                  },
                  "x-order": 3,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "backend": {
                  "description": "Where the bytes are stored (`r2` or `gdrive`).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "backend"
                  },
                  "x-order": 4,
                  "type": "string",
                  "enum": [
                    "r2",
                    "gdrive"
                  ],
                  "x-enum-varnames": [
                    "MediaAssetBackendR2",
                    "MediaAssetBackendGdrive"
                  ]
                },
                "connectionId": {
                  "description": "ID of the Google Drive connection (`connections.id`) the file was uploaded through, or the one a Picker session picked the file through. Set only when `backend` is `gdrive`; omitted for `r2`, and when that connection was later deleted.\n",
                  "x-go-name": "ConnectionID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "connection_id",
                    "json": "connectionId,omitempty"
                  },
                  "x-order": 5,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "externalId": {
                  "type": "string",
                  "description": "Identifier of the file in the person's own storage: the Google Drive file ID when `backend` is `gdrive`. Server-written once the upload is completed, or at import (`importMediaAsset`), where it names the server's copy of the picked file in the person's My Drive (always a copy Blowhorn owns, never the person's original); omitted for `r2`, whose storage location is never on the wire, and while a `gdrive` asset is `pending`.\n",
                  "x-id-format": "external",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[A-Za-z0-9_-]+$",
                  "x-oapi-codegen-extra-tags": {
                    "db": "external_id",
                    "json": "externalId,omitempty"
                  },
                  "x-order": 6
                },
                "kind": {
                  "description": "Image or video, derived by the server from `contentType`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 7,
                  "type": "string",
                  "enum": [
                    "image",
                    "video"
                  ],
                  "x-enum-varnames": [
                    "MediaAssetKindImage",
                    "MediaAssetKindVideo"
                  ]
                },
                "contentType": {
                  "description": "Media type of the file, from the closed allowlist; checked against the sniffed bytes on completion.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_type"
                  },
                  "x-order": 8,
                  "type": "string",
                  "enum": [
                    "image/png",
                    "image/jpeg",
                    "image/gif",
                    "image/webp",
                    "image/heic",
                    "video/mp4",
                    "video/quicktime",
                    "video/webm"
                  ],
                  "x-enum-varnames": [
                    "MediaAssetContentTypeImagePng",
                    "MediaAssetContentTypeImageJpeg",
                    "MediaAssetContentTypeImageGif",
                    "MediaAssetContentTypeImageWebp",
                    "MediaAssetContentTypeImageHeic",
                    "MediaAssetContentTypeVideoMp4",
                    "MediaAssetContentTypeVideoQuicktime",
                    "MediaAssetContentTypeVideoWebm"
                  ]
                },
                "bytes": {
                  "type": "integer",
                  "format": "int64",
                  "description": "Size of the file in bytes, as declared at create or, for an import, read from the Drive file. `completeMediaAsset` refuses an upload whose stored size differs.\n",
                  "minimum": 1,
                  "maximum": 5368709120,
                  "x-oapi-codegen-extra-tags": {
                    "db": "bytes"
                  },
                  "x-order": 9
                },
                "sha256": {
                  "type": "string",
                  "description": "Lowercase hex SHA-256 of the file's bytes as uploaded (after any metadata stripping), as declared at create or, for an import, computed over the bytes the server copied. `completeMediaAsset` refuses an upload whose stored bytes hash differently, and a reader compares the bytes it downloads against it before posting them.\n",
                  "minLength": 64,
                  "maxLength": 64,
                  "pattern": "^[0-9a-f]{64}$",
                  "x-oapi-codegen-extra-tags": {
                    "db": "sha256"
                  },
                  "x-order": 10
                },
                "name": {
                  "type": "string",
                  "description": "Display name of the file, typically its original file name. Shown to people only; the type is never inferred from it.\n",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "name",
                    "json": "name,omitempty"
                  },
                  "x-order": 11
                },
                "locationStripped": {
                  "type": "boolean",
                  "description": "Whether the uploading client removed location metadata (EXIF and XMP GPS, plus maker notes and device serial numbers) from the file before uploading it. Declared by the client and recorded as sent; the server does not inspect the bytes for metadata. Always `false` on an imported asset, whose file is copied as it is. `false` records that the bytes may still carry where they were captured, for example a video whose location the client could not remove.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "location_stripped"
                  },
                  "x-order": 12
                },
                "status": {
                  "type": "string",
                  "description": "Lifecycle of the asset. `pending` from create until it is completed; `ready` once the stored bytes matched the declaration; `rejected` when they did not (see `rejectionReason`); `expired` once `expiresAt` passed, whether the upload was never completed or the retention of a `ready` asset ended. Evaluated when the asset is read.\n",
                  "enum": [
                    "pending",
                    "ready",
                    "rejected",
                    "expired"
                  ],
                  "x-enum-varnames": [
                    "MediaAssetStatusPending",
                    "MediaAssetStatusReady",
                    "MediaAssetStatusRejected",
                    "MediaAssetStatusExpired"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "x-order": 13
                },
                "rejectionReason": {
                  "description": "Why the upload was rejected. Set only on a `rejected` asset.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "rejection_reason",
                    "json": "rejectionReason,omitempty"
                  },
                  "x-order": 14,
                  "type": "string",
                  "enum": [
                    "missing",
                    "size",
                    "type",
                    "checksum"
                  ],
                  "x-enum-varnames": [
                    "MediaAssetRejectionReasonMissing",
                    "MediaAssetRejectionReasonSize",
                    "MediaAssetRejectionReasonType",
                    "MediaAssetRejectionReasonChecksum"
                  ]
                },
                "retainUntil": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the client asked the asset to stay downloadable until, from the create or import payload or the last `updateMediaAsset`. Null when the client never asked, in which case the organization's default retention applies once the asset is completed.\n",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "retain_until"
                  },
                  "x-order": 15
                },
                "completedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time `completeMediaAsset` accepted the upload, or `importMediaAsset` made the asset. Null until the asset is `ready`, and on a `rejected` asset.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "completed_at"
                  },
                  "x-order": 16
                },
                "expiresAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "Time the asset stops being usable, set by the server; null when it never expires. While `pending` it is the end of the upload window (`uploadWindowSeconds` of the quota after creation). Once `ready` and no unposted, unretracted content item names it, it is `retainUntil` when the client set one, otherwise `completedAt` plus the organization's `defaultRetentionDays`, for an asset no item ever named; for one an item named and then released it is the later of `retainUntil` (when set) and the time it stopped being named plus `defaultRetentionDays`. While an unposted, unretracted content item names it, it is null: the asset does not expire before the post. Once that item is written back as posted, the organization's `removeMediaAfterPosting` decides: `rightAfter` deletes the asset, `after30Days` sets it to the posting time plus 30 days, and `never` leaves it null; an asset another unposted, unretracted item still names is not removed or given an expiry by this one. Past it the asset reads `expired`, no download is minted, the stored bytes of an `r2` asset are removed and a `gdrive` copy moves to Drive trash.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "expires_at"
                  },
                  "x-order": 17
                },
                "createdAt": {
                  "description": "Timestamp of media asset creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 18,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of last media asset modification.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 19,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the media asset was deleted. A deleted asset is never returned by the API.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-order": 20
                },
                "createdByClient": {
                  "type": "string",
                  "description": "OAuth client ID of the AI app that created the asset. Server-set from the access token, never client-settable (it is not in `MediaAssetPayload`), and never changed by an update. Empty or omitted on an asset a person created. Provenance only: it takes no part in the member's pending upload limit.\n",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_by_client",
                    "json": "createdByClient,omitempty"
                  },
                  "x-order": 21
                },
                "contentItemId": {
                  "description": "The content item (post, comment or repost) the asset is filed under: its `gdrive` copy is in `Blowhorn/activity/<contentItemId>/media/`. Server-set when the asset is created or imported with a `contentItemId`, when `copyMediaAsset` makes it, or when a content item write that names a drafts asset files it. Omitted while the asset is in `Blowhorn/drafts/` (where an asset dropped by a caller without Delete Content Item returns), and for `r2`. An asset filed under one item is refused by name when another item names it: `copyMediaAsset` makes the copy that item needs.\n",
                  "x-go-name": "ContentItemID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_item_id",
                    "json": "contentItemId,omitempty"
                  },
                  "x-order": 22,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                }
              }
            },
            "description": "Media assets included on this page of results."
          }
        }
      }
    }
  }
};

export default MediaAssetSchema;
