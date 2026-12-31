/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ContentItemSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "ContentItem",
    "description": "OpenAPI schema for content items - fingerprinted content\nvalues keyed by organization and row number, with conditional\nupdates.\nAn item's `data` is typed (`ContentItemData`): the keys the posting\nclient reads, with their types and the platform spellings it posts to.\nKeys outside the typed set are kept as given. `date_promoted`,\n`promotion_link` and `extra[\"Approved by\"]` record what the posting\nclient and a person did; an AI app (an OAuth client) may send them only\nunchanged.\nThree writes change an item: `updateContentItem` replaces the fields it\nsends (a sent `data` replaces the whole blob), `updateContentItemFields`\nmerges the `data` keys it sends into the stored ones, and\n`retractContentItem` takes a queued item back out of the queue without\ndeleting it. All three are conditional on the item's fingerprint.\nPer-item rules of engagement and thread links are not part of this\ncontract: the posting client cannot run them yet, so a write that sends\n`rulesOfEngagement`, `threadId`, `replyToId` or `threadIndex` is refused\nwith a 400 like any other unknown field (docs/content-item-contract.md).\nAn item's approval is resolved at insert and again at each content edit\nfrom its `approvalPolicy` (explicit `required` or `not_required` wins;\n`inherit` or absent inherits from higher-level settings). Interim: until\nthe upstream policies exist, `inherit` or absent resolves by the\norganization's plan: to `required` when the plan has publish approval and\nthe writer lacks Decide Content Item Approvals (read in the session\norganization and narrowed by the token's scopes, like any key), and to\n`not_required` otherwise. The posting client posts an item only when its\n`data.approved` is true (marked ready) and its `approved` is true (no\nhold), so a hold is the second gate, never the only one (the two-gate\nrule in docs/content-item-contract.md).\nA content edit that resolves to required resets an approved item to\nunapproved. Any content edit supersedes the item's open request, if any,\nand an item it leaves unapproved gets a fresh pending request for the\ncontent as it now is, so after the edit an unapproved item has an open\nrequest (see updateContentItem and the invariant in\ndocs/content-item-contract.md). A change to `approvalPolicy` alone whose\nresolved result is required resets an approved item the same way. Only a person\nholding Decide Content Item Approvals may write an `approvalPolicy` value\nthat changes the stored one.\nOrganization scope: every operation acts only in the organization the\nsession resolved to (X-Current-Orgid, then the user's selected\norganization), and only when the caller is a live member of it.\nAuthorization: each operation requires one permission key in that\norganization (Catalog Management / Content Items: View Content\nItems for the reads, Create Content Item, Edit Content Item, Retract\nContent Item and Delete Content Item for the writes); a caller without\nit receives a\n403 before any row is read. Past that check, an id that does not name\na live content item of the organization, and a caller who is not a\nlive member of it, receive the same 404, so the existence of another\norganization's rows is never disclosed.\n",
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
      "name": "contentItems",
      "description": "Operations related to content items."
    }
  ],
  "paths": {
    "/api/content-items": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "contentItems"
        ],
        "summary": "List content items",
        "operationId": "listContentItems",
        "x-mcp": {
          "expose": true,
          "title": "List content items",
          "scope": "content:read",
          "description": "Read-only. Returns a paginated list of the live content items in the organization of the authenticated session, ordered by `rowNumber` unless `order` names another column (`rowNumber`, `createdAt`, `updatedAt`). `search` matches the profile or the content values, case-insensitively. Each item's `data` holds what it posts (`platform`, `message_text` and the other typed keys), whether it is marked ready (`data.approved`) and, once posted, `date_promoted` and `promotion_link`; its `approved` is false while a person's approval is pending. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Returns a paginated list of the live content items in the\norganization of the authenticated session, ordered by `rowNumber`\nunless `order` names another column (`rowNumber`, `createdAt`,\n`updatedAt`). `search` matches the profile or the content values,\ncase-insensitively. An `X-Current-Orgid` that is not a UUID answers\n400. A `threadId` query parameter is not part of this operation; a\nserver ignores it like any unknown query parameter.\nOptional keyset paging (`cursor` and `limit`, docs/http-api-design.md)\norders rows by `rowNumber ASC, id ASC` and returns `nextCursor`;\nomitting both keeps offset paging unchanged. Combining `cursor` or\n`limit` with `page`, `pageSize`, `pagesize`, or `order` answers 400.\n",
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
            "description": "Number of items per page (canonical camelCase form).",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "description": "Number of items per page. Deprecated alias of pageSize;\ncanonical `pageSize` wins when both are present.\n",
            "deprecated": true,
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "cursor",
            "in": "query",
            "required": false,
            "description": "Opaque position in a cursor-paged list: the `nextCursor` of the previous page, sent back unchanged with the same filters. Omit it for the first page. A cursor is not a page number or an offset, so a row recorded while a client pages is never skipped or read twice. A cursor that the server did not issue, or one sent with different filters, answers 400 (docs/http-api-design.md, cursor paging).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 512
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor`, or an omitted one on a route that also pages by offset, ends the list.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 500,
              "default": 100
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
            "name": "profile",
            "in": "query",
            "required": false,
            "description": "Filter by owning profile subject (exact match).",
            "schema": {
              "type": "string"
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
            "description": "Content item page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of content items.",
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
                    "contentItems": {
                      "type": "array",
                      "items": {
                        "x-go-type": "ContentItem",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Content Item Schema",
                        "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "profile",
                          "rowNumber",
                          "fingerprint",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Server-generated content item ID.",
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
                          "profile": {
                            "type": "string",
                            "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "profile"
                            },
                            "x-order": 3
                          },
                          "rowNumber": {
                            "type": "integer",
                            "description": "Row number of the content item, unique across the live content items of the organization.",
                            "minimum": 1,
                            "x-oapi-codegen-extra-tags": {
                              "db": "row_number"
                            },
                            "x-order": 4
                          },
                          "fingerprint": {
                            "type": "string",
                            "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "fingerprint"
                            },
                            "x-order": 5
                          },
                          "data": {
                            "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "data"
                            },
                            "x-order": 6,
                            "type": "object",
                            "additionalProperties": true,
                            "properties": {
                              "platform": {
                                "type": "string",
                                "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                                "enum": [
                                  "linkedin",
                                  "x",
                                  "twitter",
                                  "reddit",
                                  "hn",
                                  "slack",
                                  "bluesky",
                                  "github",
                                  "youtube",
                                  "layer5",
                                  "meshery"
                                ],
                                "x-enum-varnames": [
                                  "ContentItemPlatformLinkedin",
                                  "ContentItemPlatformX",
                                  "ContentItemPlatformTwitter",
                                  "ContentItemPlatformReddit",
                                  "ContentItemPlatformHn",
                                  "ContentItemPlatformSlack",
                                  "ContentItemPlatformBluesky",
                                  "ContentItemPlatformGithub",
                                  "ContentItemPlatformYoutube",
                                  "ContentItemPlatformLayer5",
                                  "ContentItemPlatformMeshery"
                                ]
                              },
                              "approved": {
                                "type": "boolean",
                                "nullable": true,
                                "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                              },
                              "promote_on": {
                                "type": "string",
                                "format": "date-time",
                                "nullable": true,
                                "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                              },
                              "message_text": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 40000,
                                "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                              },
                              "title": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 300,
                                "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                              },
                              "destination": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                              },
                              "encoded_post": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 40000,
                                "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                              },
                              "image_url": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "pattern": "^(https?://\\S+)?$",
                                "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                              },
                              "video_url": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "pattern": "^(https?://\\S+)?$",
                                "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                              },
                              "gdrive_link": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "pattern": "^(https?://\\S+)?$",
                                "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                              },
                              "amplify": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                              },
                              "comment_on": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "pattern": "^(https?://\\S+)?$",
                                "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                              },
                              "date_promoted": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 65535,
                                "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                              },
                              "promotion_link": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 65535,
                                "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                              },
                              "extra": {
                                "type": "object",
                                "additionalProperties": true,
                                "nullable": true,
                                "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                                "properties": {
                                  "Visibility": {
                                    "type": "string",
                                    "nullable": true,
                                    "description": "YouTube only. Who can see the upload.",
                                    "enum": [
                                      "private",
                                      "unlisted",
                                      "public"
                                    ],
                                    "x-enum-varnames": [
                                      "ContentItemVisibilityPrivate",
                                      "ContentItemVisibilityUnlisted",
                                      "ContentItemVisibilityPublic"
                                    ]
                                  },
                                  "Short": {
                                    "type": "string",
                                    "nullable": true,
                                    "description": "YouTube only. Whether the upload is a Short.",
                                    "enum": [
                                      "yes",
                                      "no"
                                    ],
                                    "x-enum-varnames": [
                                      "ContentItemShortYes",
                                      "ContentItemShortNo"
                                    ]
                                  },
                                  "Community": {
                                    "type": "string",
                                    "nullable": true,
                                    "description": "YouTube only. Whether the upload is shared to the channel's community.",
                                    "enum": [
                                      "yes",
                                      "no"
                                    ],
                                    "x-enum-varnames": [
                                      "ContentItemCommunityYes",
                                      "ContentItemCommunityNo"
                                    ]
                                  },
                                  "Approved by": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 500,
                                    "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp of content item creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 7,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of last content item modification.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the content item was soft-deleted.",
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
                            "x-order": 9
                          },
                          "createdBy": {
                            "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                            "x-go-name": "CreatedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by",
                              "json": "createdBy,omitempty"
                            },
                            "x-order": 10,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "mediaAssetIds": {
                            "type": "array",
                            "uniqueItems": true,
                            "maxItems": 20,
                            "x-go-type": "pq.StringArray",
                            "x-go-type-import": {
                              "path": "github.com/lib/pq"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "items": {
                              "type": "string",
                              "format": "uuid",
                              "description": "ID of a media_asset in the same organization."
                            },
                            "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "media_asset_ids",
                              "json": "mediaAssetIds,omitempty"
                            },
                            "x-order": 11
                          },
                          "approved": {
                            "type": "boolean",
                            "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                            "default": false,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "approved",
                              "json": "approved"
                            },
                            "x-order": 12
                          },
                          "createdByClient": {
                            "type": "string",
                            "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by_client",
                              "json": "createdByClient,omitempty"
                            },
                            "x-order": 13
                          },
                          "approvalPolicy": {
                            "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "approval_policy",
                              "json": "approvalPolicy,omitempty"
                            },
                            "x-order": 14,
                            "type": "string",
                            "enum": [
                              "required",
                              "not_required",
                              "inherit"
                            ],
                            "x-enum-varnames": [
                              "ApprovalPolicyRequired",
                              "ApprovalPolicyNotRequired",
                              "ApprovalPolicyInherit"
                            ]
                          },
                          "approvalRequired": {
                            "type": "boolean",
                            "readOnly": true,
                            "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "approval_required",
                              "json": "approvalRequired,omitempty"
                            },
                            "x-order": 15
                          },
                          "approvalPolicySource": {
                            "type": "string",
                            "readOnly": true,
                            "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                            "enum": [
                              "item",
                              "workspace",
                              "profile",
                              "organization",
                              "platform",
                              "fallback"
                            ],
                            "x-enum-varnames": [
                              "ApprovalPolicySourceItem",
                              "ApprovalPolicySourceWorkspace",
                              "ApprovalPolicySourceProfile",
                              "ApprovalPolicySourceOrganization",
                              "ApprovalPolicySourcePlatform",
                              "ApprovalPolicySourceFallback"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "approval_policy_source",
                              "json": "approvalPolicySource,omitempty"
                            },
                            "x-order": 16
                          },
                          "retractedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "retracted_at",
                              "json": "retractedAt,omitempty"
                            },
                            "x-order": 17
                          },
                          "retractedBy": {
                            "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                            "x-go-name": "RetractedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "retracted_by",
                              "json": "retractedBy,omitempty"
                            },
                            "x-order": 18,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "retractedByClient": {
                            "type": "string",
                            "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retracted_by_client",
                              "json": "retractedByClient,omitempty"
                            },
                            "x-order": 19
                          },
                          "retractionReason": {
                            "type": "string",
                            "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                            "maxLength": 500,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retraction_reason",
                              "json": "retractionReason,omitempty"
                            },
                            "x-order": 20
                          }
                        }
                      },
                      "description": "Content items included on this page of results."
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "x-omitempty": true,
                      "maxLength": 512,
                      "description": "Opaque keyset cursor for the next page when paged with `cursor` or `limit`. Send it back unchanged as `cursor` with the same filters; null or omitted on the last cursor page, and omitted in offset mode."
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
          "contentItems"
        ],
        "summary": "Insert a content item",
        "operationId": "insertContentItem",
        "x-mcp": {
          "expose": true,
          "title": "Add a content item to the queue",
          "scope": "content:write",
          "description": "Adds one planned post to the organization's queue. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. Send `profile`, the id of one of the organization's profiles, and `data`: `platform` (linkedin, x, reddit, hn, slack, bluesky, github or youtube), `message_text`, and what the platform needs of `title`, `destination`, `encoded_post`, `image_url`, `video_url`, `gdrive_link`, `amplify` and `comment_on`; `promote_on` (an RFC 3339 time) holds it until then. It posts only when both gates are open: `data.approved` is true (marked ready; leave it out to keep a draft) and no hold is open (`approved` is true). When the organization's plan has publish approval and you lack Decide Content Item Approvals (an AI app's token never carries it), the item lands held, with `approved` false and a pending approval request that only a person decides in the app (no tool can approve or deny); otherwise it lands with no hold, and a ready item posts at the next posting run. Never send `date_promoted`, `promotion_link` or `extra[\"Approved by\"]`: the posting client and people record them, and a value from an AI app answers 400. Send `idempotencyKey` so a retry is safe: the same key with the same request returns the first result and creates nothing again, and the same key with a different request answers 422. The plan limits items created per UTC day, counting every create, deleted ones included, whoever made it; past a positive quantity the call answers 429 until midnight UTC; quantity 0 answers 403. An `approvalPolicy` of `required` or `not_required` answers 403 without Decide Content Item Approvals, so omit it. An unknown field, a value outside its type, a `profile` that names no profile of the organization or an `X-Current-Orgid` that is not a UUID answers 400."
        },
        "parameters": [
          {
            "name": "Idempotency-Key",
            "in": "header",
            "required": false,
            "description": "Client-chosen key that makes a create safe to retry. The server keeps the organization, the user, the key, a hash of the request and the final response for 24 hours. Only a final response that is not a 5xx is stored. The server answers a 5xx only after it has rolled back the write; a 5xx it answers is not stored and releases the key's claim, so a retry with the same key is processed as new. A response the server has committed is final and is stored, even if a gateway in front of the server later fails the client's connection. A retry with the same key and the same request hash returns the stored response without creating anything again. A retry with the same key and a different request hash answers 422 and creates nothing. A retry with the same key that arrives while the earlier request with that key is still being processed answers 409 with the body `code` `idempotency_key_in_flight` and creates nothing. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. Precedence: while the first request with a key is in flight, every retry with that key answers 409 whatever its body; only once the first request has finished does a retry with a different body answer 422. The in-flight claim of a request that never finished expires 24 hours after it was taken, the same TTL as the stored response; no shorter in-flight lease applies. A retry after that expiry is processed as new. Omitted, the create is not deduplicated. Use a fresh random value (a UUID) per intended create.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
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
        "description": "Inserts a new content item. Insert-only: any supplied\n`id` and `expectedFingerprint` are ignored; existing rows change\nonly through the conditional `updateContentItem`. The\n`fingerprint` is server-computed. Row numbers are unique across\nthe live content items of the organization, whatever their\n`profile`. When `rowNumber` is omitted the server assigns the next\nrow number of the organization (one more than the highest row\nnumber the organization has used, counting soft-deleted content\nitems so a deleted item's number is not handed out again by\nassignment), atomically with the insert, so\nconcurrent inserts never receive the same number. An organization\nthat has never had a content item is assigned row number 1 first.\nA supplied\n`rowNumber` that another live content item of the organization\nalready holds refuses the insert with a 409 (`code`\n`row_number_taken`).\nThe body is closed: a field it does not declare is refused with a\n400 and nothing is inserted. That includes `rulesOfEngagement`,\n`threadId`, `replyToId` and `threadIndex`, which the posting client\ncannot run (docs/content-item-contract.md, \"Not in the contract\").\n`data` is checked against `ContentItemData` (types, the platform\nspellings, the `promote_on` time, lengths), and a value outside it\nis refused with a 400; keys outside the typed set are stored as\ngiven. `profile` must name a live profile of the session\norganization, else 400.\nResult and record keys: a write by an AI app (the access token\ncarries an OAuth client) that sends a non-empty `date_promoted`,\n`promotion_link` or `extra[\"Approved by\"]` is refused with a 400\nand nothing is inserted. A person's write and the posting client's\nmay set them.\nEach `mediaAssetIds` entry a write adds must name a media asset of the\nsession organization, else 400 (the same 400 for a missing, another\norganization's and a deleted asset), on insert and on update alike;\nids the item already listed are not rechecked, so a posted item whose\nasset has since expired or been removed stays editable.\nEach added entry must also be a `ready` asset: a `pending`, `rejected` or\n`expired` asset answers 400 too, so an approver always reviews media\nwhose bytes are final (a `ready` asset's bytes never change).\nDeleting an asset afterwards does not check content item\nreferences, so the posting client still checks readiness when the\nitem posts.\nFiling: a `gdrive` asset still in `Blowhorn/drafts/` that the\nwrite names is filed under `Blowhorn/activity/<item id>/media/` in\nthe same call. An asset already filed under another item answers\n400 naming the asset: `copyMediaAsset` makes the copy this item\nneeds. An asset dropped from `mediaAssetIds` on update: a caller who holds Delete Content Item sees the asset deleted at once (no versions), its Drive copy moving to the Drive trash; for any other caller, including a hosted tool, the asset is unfiled (its `contentItemId` is cleared and its Drive copy moves back to `Blowhorn/drafts/`) and lapses `defaultRetentionDays` after it stopped being named. Either way nothing is removed while another unposted, unretracted item of the organization still names it (an `r2` asset can be named by several items of one order). The\norganization's `removeMediaAfterPosting` setting applies to the\nitem's assets once it is written back as posted (see\n`docs/media-asset-contract.md`).\nThe organization's plan limits how many content items may be\ncreated per UTC day (the `ContentItemsPerDay` quantity). Every\ncreate since 00:00 UTC counts, deleted items included, whoever made\nit; when the quantity is above 0, an insert once the count has\nreached it answers 429 with a `Retry-After` that reaches the next\nmidnight UTC. A plan that does not list the feature or lists it with\nquantity 0 answers the plan-miss 403 instead. No\npermission key lifts it. `createdByClient` is provenance only and\ntakes no part in the count.\nThe optional `Idempotency-Key` header makes the insert safe to\nretry: within 24 hours the same key with the same request hash\nreturns the first response without inserting again, and the same\nkey with a different request hash answers 422 and inserts nothing.\nA retry with the same key that arrives while the first request with\nthat key is still being processed answers 409 with the body `code`\n`idempotency_key_in_flight` and inserts nothing. Once the first request\nhas finished without a 5xx, a retry receives the stored response; after\na 5xx, a retry is processed as new. Precedence: while the\nfirst request with a key is in flight, every retry with that key\nanswers 409 whatever its body; only once the first request has finished\ndoes a retry with a different body answer 422. An in-flight claim on a\nrequest that never finished expires 24 hours after it was taken, the\nsame TTL as the stored response (no shorter in-flight lease applies),\nand a retry after that is processed as new. The permanent 409 of\nthis operation carries `row_number_taken`, so a client tells the\nin-flight case by its `code`.\nA caller whose effective keys lack Decide Content Item Approvals in\nthe session organization who sends `approvalPolicy` `required` or\n`not_required` gets a 403 and nothing is inserted; a caller holding\nthat key may send any value. Omitted or `inherit`, the item inherits\n(the server stores both as null, so they are the same value). The server resolves the effective approval once,\nhere: when it is required the item lands `approved` false with a\npending `content_item_approval` request; when it is not required the\nserver sets `approved` true and opens no request. Interim: until the\nupstream policies exist, inherit resolves by the organization's plan:\nto required when the plan has publish approval and the writer lacks\nDecide Content Item Approvals (narrowed by the token's scopes), and\nto not required otherwise.\n`approved` is never in the payload (docs/content-item-contract.md,\nApproval policy).\n",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "Payload for inserting or updating a content item (`insertContentItem`\nand `updateContentItem`). Contains only client-settable fields, and it\nis closed: a server refuses a field it does not declare with a 400 and\nwrites nothing. The owning `organizationId` (derived from the\nauthenticated session), the server-computed `fingerprint`, the\nserver-set `createdByClient`, `approved` (set only by\n`approveRequest` in the request construct), the server-computed\n`approvalRequired` and `approvalPolicySource`, the retraction record\n(set only by `retractContentItem`) and the server-generated\n`createdAt` / `updatedAt` timestamps are intentionally excluded.\n`approvalPolicy` is the one approval field a write carries; a caller\nwithout Decide Content Item Approvals may send only the stored value,\nor omit it (docs/content-item-contract.md, Approval policy).\n",
                "required": [
                  "profile"
                ],
                "properties": {
                  "id": {
                    "description": "Existing content item ID for updates; ignored on insert.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "profile": {
                    "type": "string",
                    "description": "ID of the owning profile: a live profile of the session\norganization. A write that sets it, or changes it, to a value\nthat names no such profile is refused with a 400; a write that\nsends back the stored value is never refused for it.\n",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "rowNumber": {
                    "type": "integer",
                    "description": "Row number of the content item, unique across the live content\nitems of the organization. Optional: omitted on insert, the\nserver assigns the next row number of the organization; omitted\non update, the stored row number is kept.\n",
                    "minimum": 1
                  },
                  "data": {
                    "description": "The content values (`ContentItemData`). On insert, the item's\nvalues; on update, a sent `data` replaces the stored blob whole\nand an omitted one keeps it.\n",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "type": "object",
                    "additionalProperties": true,
                    "properties": {
                      "platform": {
                        "type": "string",
                        "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                        "enum": [
                          "linkedin",
                          "x",
                          "twitter",
                          "reddit",
                          "hn",
                          "slack",
                          "bluesky",
                          "github",
                          "youtube",
                          "layer5",
                          "meshery"
                        ],
                        "x-enum-varnames": [
                          "ContentItemPlatformLinkedin",
                          "ContentItemPlatformX",
                          "ContentItemPlatformTwitter",
                          "ContentItemPlatformReddit",
                          "ContentItemPlatformHn",
                          "ContentItemPlatformSlack",
                          "ContentItemPlatformBluesky",
                          "ContentItemPlatformGithub",
                          "ContentItemPlatformYoutube",
                          "ContentItemPlatformLayer5",
                          "ContentItemPlatformMeshery"
                        ]
                      },
                      "approved": {
                        "type": "boolean",
                        "nullable": true,
                        "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                      },
                      "promote_on": {
                        "type": "string",
                        "format": "date-time",
                        "nullable": true,
                        "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                      },
                      "message_text": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                      },
                      "title": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 300,
                        "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                      },
                      "destination": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                      },
                      "encoded_post": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                      },
                      "image_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                      },
                      "video_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                      },
                      "gdrive_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                      },
                      "amplify": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                      },
                      "comment_on": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                      },
                      "date_promoted": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                      },
                      "promotion_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                      },
                      "extra": {
                        "type": "object",
                        "additionalProperties": true,
                        "nullable": true,
                        "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                        "properties": {
                          "Visibility": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Who can see the upload.",
                            "enum": [
                              "private",
                              "unlisted",
                              "public"
                            ],
                            "x-enum-varnames": [
                              "ContentItemVisibilityPrivate",
                              "ContentItemVisibilityUnlisted",
                              "ContentItemVisibilityPublic"
                            ]
                          },
                          "Short": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is a Short.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemShortYes",
                              "ContentItemShortNo"
                            ]
                          },
                          "Community": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is shared to the channel's community.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemCommunityYes",
                              "ContentItemCommunityNo"
                            ]
                          },
                          "Approved by": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 500,
                            "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                          }
                        }
                      }
                    }
                  },
                  "expectedFingerprint": {
                    "type": "string",
                    "description": "Optimistic-concurrency precondition for update: when supplied,\nthe update applies only when the stored fingerprint still\nmatches, and is refused with a 409 otherwise. Ignored on\ninsert.\n",
                    "maxLength": 255
                  },
                  "mediaAssetIds": {
                    "type": "array",
                    "uniqueItems": true,
                    "maxItems": 20,
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "items": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of a media_asset in the same organization."
                    },
                    "description": "The media assets the item posts, in posting order. Omitted on\ninsert means none; omitted on update keeps the stored list (old\nclients send the whole item without it); an empty array clears it.\nEvery id the write adds must name a live `ready` media asset of the\nsession organization, else 400; ids the item already listed are\nnot rechecked.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "mediaAssetIds,omitempty"
                    }
                  },
                  "approvalPolicy": {
                    "description": "The item's own approval policy. Optional: omitted on insert, the\nitem inherits; omitted on update, the stored value is kept;\n`inherit` on update clears an explicit value back to inherit; the\nfield does not accept null.\nA caller without Decide Content Item Approvals in the session\norganization is refused with a 403 and nothing changes when it\nsends a value that would change the stored one: on insert,\n`required` or `not_required`; on update, a value different from\nthe stored one (absent and `inherit` are one value, since the\nserver stores `inherit` as null). Sending back the unchanged stored value\nis accepted, and an omitted value on update keeps the stored one and is\nnever refused. An AI app token never carries that key. Interim: until\nthe upstream policies exist, `inherit` or absent resolves by the\norganization's plan (to `required` when the plan has publish\napproval and the writer lacks Decide Content Item Approvals,\nnarrowed by the token's scopes, to `not_required` otherwise), and\nthe item's approval source is `item` for an explicit value or\n`fallback` for `inherit` or absent.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "approvalPolicy,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "required",
                      "not_required",
                      "inherit"
                    ],
                    "x-enum-varnames": [
                      "ApprovalPolicyRequired",
                      "ApprovalPolicyNotRequired",
                      "ApprovalPolicyInherit"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Content item created",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                      "x-order": 9
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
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
            "description": "Forbidden - the caller lacks the Create Content Item key, or sent an `approvalPolicy` of `required` or `not_required` without Decide Content Item Approvals. Nothing is inserted. When the organization's plan does not list `ContentItemsPerDay` or lists it with `quantity` `0`, the refusal is a plan miss: a `MeshkitError` body that carries `planRequirement`.",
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
            "description": "Conflict on insert. The body's `code` says which: `row_number_taken` is permanent for this payload, and `idempotency_key_in_flight` is a retry whose first request with the same Idempotency-Key is still being processed. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. A body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing is inserted in any case.\n",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "description": "Body of an insert refused for a permanent conflict with the content. `code` is the machine-readable reason and `message` the sentence the caller is shown. The in-flight retry body is `IdempotencyKeyInFlightError` in v1beta2 core.",
                      "additionalProperties": false,
                      "required": [
                        "code",
                        "message"
                      ],
                      "properties": {
                        "code": {
                          "type": "string",
                          "description": "`row_number_taken`: a live item of the organization holds the `rowNumber`.\n",
                          "enum": [
                            "row_number_taken"
                          ]
                        },
                        "message": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The sentence the caller is shown."
                        }
                      }
                    },
                    {
                      "type": "object",
                      "description": "A retry whose Idempotency-Key is still in flight. Nothing was created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new.",
                      "required": [
                        "code",
                        "message"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "code": {
                          "type": "string",
                          "description": "Machine-readable reason. Always `idempotency_key_in_flight` for this body.",
                          "enum": [
                            "idempotency_key_in_flight"
                          ]
                        },
                        "message": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The sentence the caller is shown."
                        }
                      }
                    },
                    {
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
                  ]
                }
              }
            }
          },
          "422": {
            "description": "Unprocessable - the Idempotency-Key was already used with a different request body",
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
          }
        }
      }
    },
    "/api/content-items/{contentItemId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "contentItems"
        ],
        "summary": "Get a content item by ID",
        "operationId": "getContentItem",
        "x-mcp": {
          "expose": true,
          "title": "Get a content item",
          "scope": "content:read",
          "description": "Read-only. Returns the content item with the given ID in the organization of the authenticated session. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "description": "Content item ID",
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
            "description": "Content item response",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                      "x-order": 9
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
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
          "contentItems"
        ],
        "summary": "Update a content item",
        "operationId": "updateContentItem",
        "x-mcp": {
          "expose": true,
          "title": "Edit a content item",
          "scope": "content:write",
          "description": "Replaces the fields it sends of the content item with the given ID. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. A sent `data` replaces the whole blob: read the item first and send every key back, or use `updateContentItemFields` to change only some keys. `data` takes the keys `insertContentItem` lists (`platform`, `message_text`, `title`, `destination`, `encoded_post`, `promote_on`, `approved`, the media links, `amplify`, `comment_on`, `extra`). Send `expectedFingerprint` from the latest read: a stale value answers 409 and changes nothing. A retry of a call that succeeded also answers 409, because the fingerprint changed, so it never applies twice: read the item again and check whether the change is there. The item posts only when both gates are open: `data.approved` is true (marked ready) and no hold is open (`approved` is true). Set `data.approved` to true to mark it ready, or to false to take it back to a draft. A content edit checks the hold again: the item is held, with `approved` false and a new pending approval request that only a person decides in the app (no tool can approve or deny), when its stored approval policy is `required`, or when it inherits, the organization's plan has publish approval and you lack Decide Content Item Approvals. Otherwise an approved item stays approved. An edit never lifts a hold; a held item stays held with a fresh request. Send `date_promoted`, `promotion_link` and `extra[\"Approved by\"]` back exactly as read: an AI app that changes or drops one gets 400. An `approvalPolicy` that differs from the stored one answers 403 without Decide Content Item Approvals, so omit it or send the stored value. An unknown field, a value outside its type or an `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Conditionally updates the content item. When\n`expectedFingerprint` is supplied and stale, the update is\nrefused with a 409, as is an update that would move the item\nonto a `rowNumber` another live content item of the organization\nholds. An omitted `rowNumber` keeps the stored one.\nAn omitted `mediaAssetIds` keeps the stored list and `[]`\nclears it. Assets the sent list drops follow the rule of `insertContentItem` (deleted\nat once only for a caller who holds Delete Content Item and when no other\nunposted, unretracted item names them; otherwise unfiled into `Blowhorn/drafts/` and lapsing), and a drafts\nasset it names is filed under this item and one filed under another\nitem is refused with 400 naming it, exactly as on insert. A sent `data` replaces the stored blob whole; an omitted\n`data` keeps it (`updateContentItemFields` merges keys instead).\nThe body is closed, as on insert: an undeclared field, including\n`rulesOfEngagement`, `threadId`, `replyToId` and `threadIndex`, is\nrefused with a 400 and nothing changes.\nValidation: each `data` key whose value the write changes is checked\nagainst `ContentItemData`, and a `profile` the write changes must\nname a live profile of the session organization; a value outside\nthem is refused with a 400 and nothing changes. A key the write\nsends back as stored is never refused, so a write-back of an item\nstored before `data` was typed keeps working.\nResult and record keys: a write by an AI app (the access token\ncarries an OAuth client) whose `data` would change the stored\n`date_promoted`, `promotion_link` or `extra[\"Approved by\"]`\n(including dropping one from a replaced blob) is refused with a 400\nand nothing changes; sending them back unchanged is accepted. A\nperson's write and the posting client's may change them.\n`approved` is not in the payload, and no update sets it to true;\nonly `approveRequest` does. A content edit, or an `approvalPolicy`\nchange whose resolved result is required, can reset it, as described\nbelow. A caller without Decide Content Item\nApprovals gets a 403 if it sends an `approvalPolicy` different from\nthe stored one (absent and `inherit` count as one value, since\nthe server stores `inherit` as null);\nsending back the unchanged stored value is accepted and changes\nnothing. An omitted `approvalPolicy` keeps the stored value and is not\na change, so it is never refused.\nApproval on a content edit. An update that changes the item's\ncontent re-resolves its effective approval in the same transaction,\nwith the same rule as insert: the `approvalPolicy` the update stores,\nthen the higher-level settings (interim: `inherit` or absent resolves\nby the organization's plan, to `required` when the plan has publish\napproval and the writer lacks Decide Content Item Approvals, narrowed\nby the token's scopes, and to `not_required` otherwise). It records `approvalRequired` and\n`approvalPolicySource` again. Content is `profile`, `rowNumber`,\n`data` (without the server-owned `Approved?` mirror and the result\nand record keys) and `mediaAssetIds`, compared with the stored\nvalues, so a write-back that sends them unchanged is not an edit.\nThese never trigger it: the `approvalPolicy` (a change to it alone\nis handled below), `expectedFingerprint`, `id`, and a change to\nthe result and record keys `date_promoted`, `promotion_link` and\n`extra[\"Approved by\"]` (the posting client recording a post, a\nperson recording an approval). The one exception: a write that\nempties a `date_promoted` that was set puts the item back in the\nqueue, so it is a content edit.\nWhatever the resolved approval, the item's open\n`content_item_approval` request, if it has one, is superseded: it is\nclosed with `status` `superseded`, `decidedAt` set to the edit time,\nand no `decidedBy` and no `note`. When approval resolves to required,\nan item that was `approved` is set to `approved` false. When approval\nresolves to not required, `approved` is unchanged: an approved item\nstays approved and opens no request. An item the edit leaves\nunapproved gets a fresh pending request for the content as it now is,\nin the same transaction, so after the edit an unapproved item has an\nopen request\n(the open-request invariant in docs/content-item-contract.md). An\nupdate never approves: the item stays unapproved until a decider\napproves that request. A failed write keeps none of these changes, the item and\nits requests alike.\nApproval on an `approvalPolicy` change. A write that changes the stored\npolicy and no content re-resolves the approval the same way, in the\nsame transaction. When the result is required and the item was\n`approved`, `approved` is set to false and a pending request opens,\nunless one is already pending. Any other result changes no `approved`\nand closes no request: a result that is not required leaves an unapproved\nitem unapproved, and its open request stays pending for a decider. An\nunapproved item with no open request, after a denial for example, gets\na fresh pending request in the same write, whatever the result. The\nstored `approvalRequired` and `approvalPolicySource` are rewritten to\nthe new result. Sending back the unchanged stored policy re-resolves\nnothing. A write that changes nothing (a whole-item write-back of the\nstored content and policy) opens no request and closes none, so a\ndenied item stays denied until a content edit or an `approvalPolicy`\nchange. This applies to every writer, a person included.\n",
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "description": "Content item ID",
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
                "additionalProperties": false,
                "description": "Payload for inserting or updating a content item (`insertContentItem`\nand `updateContentItem`). Contains only client-settable fields, and it\nis closed: a server refuses a field it does not declare with a 400 and\nwrites nothing. The owning `organizationId` (derived from the\nauthenticated session), the server-computed `fingerprint`, the\nserver-set `createdByClient`, `approved` (set only by\n`approveRequest` in the request construct), the server-computed\n`approvalRequired` and `approvalPolicySource`, the retraction record\n(set only by `retractContentItem`) and the server-generated\n`createdAt` / `updatedAt` timestamps are intentionally excluded.\n`approvalPolicy` is the one approval field a write carries; a caller\nwithout Decide Content Item Approvals may send only the stored value,\nor omit it (docs/content-item-contract.md, Approval policy).\n",
                "required": [
                  "profile"
                ],
                "properties": {
                  "id": {
                    "description": "Existing content item ID for updates; ignored on insert.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "profile": {
                    "type": "string",
                    "description": "ID of the owning profile: a live profile of the session\norganization. A write that sets it, or changes it, to a value\nthat names no such profile is refused with a 400; a write that\nsends back the stored value is never refused for it.\n",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "rowNumber": {
                    "type": "integer",
                    "description": "Row number of the content item, unique across the live content\nitems of the organization. Optional: omitted on insert, the\nserver assigns the next row number of the organization; omitted\non update, the stored row number is kept.\n",
                    "minimum": 1
                  },
                  "data": {
                    "description": "The content values (`ContentItemData`). On insert, the item's\nvalues; on update, a sent `data` replaces the stored blob whole\nand an omitted one keeps it.\n",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "type": "object",
                    "additionalProperties": true,
                    "properties": {
                      "platform": {
                        "type": "string",
                        "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                        "enum": [
                          "linkedin",
                          "x",
                          "twitter",
                          "reddit",
                          "hn",
                          "slack",
                          "bluesky",
                          "github",
                          "youtube",
                          "layer5",
                          "meshery"
                        ],
                        "x-enum-varnames": [
                          "ContentItemPlatformLinkedin",
                          "ContentItemPlatformX",
                          "ContentItemPlatformTwitter",
                          "ContentItemPlatformReddit",
                          "ContentItemPlatformHn",
                          "ContentItemPlatformSlack",
                          "ContentItemPlatformBluesky",
                          "ContentItemPlatformGithub",
                          "ContentItemPlatformYoutube",
                          "ContentItemPlatformLayer5",
                          "ContentItemPlatformMeshery"
                        ]
                      },
                      "approved": {
                        "type": "boolean",
                        "nullable": true,
                        "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                      },
                      "promote_on": {
                        "type": "string",
                        "format": "date-time",
                        "nullable": true,
                        "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                      },
                      "message_text": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                      },
                      "title": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 300,
                        "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                      },
                      "destination": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                      },
                      "encoded_post": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                      },
                      "image_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                      },
                      "video_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                      },
                      "gdrive_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                      },
                      "amplify": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                      },
                      "comment_on": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                      },
                      "date_promoted": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                      },
                      "promotion_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                      },
                      "extra": {
                        "type": "object",
                        "additionalProperties": true,
                        "nullable": true,
                        "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                        "properties": {
                          "Visibility": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Who can see the upload.",
                            "enum": [
                              "private",
                              "unlisted",
                              "public"
                            ],
                            "x-enum-varnames": [
                              "ContentItemVisibilityPrivate",
                              "ContentItemVisibilityUnlisted",
                              "ContentItemVisibilityPublic"
                            ]
                          },
                          "Short": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is a Short.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemShortYes",
                              "ContentItemShortNo"
                            ]
                          },
                          "Community": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is shared to the channel's community.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemCommunityYes",
                              "ContentItemCommunityNo"
                            ]
                          },
                          "Approved by": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 500,
                            "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                          }
                        }
                      }
                    }
                  },
                  "expectedFingerprint": {
                    "type": "string",
                    "description": "Optimistic-concurrency precondition for update: when supplied,\nthe update applies only when the stored fingerprint still\nmatches, and is refused with a 409 otherwise. Ignored on\ninsert.\n",
                    "maxLength": 255
                  },
                  "mediaAssetIds": {
                    "type": "array",
                    "uniqueItems": true,
                    "maxItems": 20,
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "items": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of a media_asset in the same organization."
                    },
                    "description": "The media assets the item posts, in posting order. Omitted on\ninsert means none; omitted on update keeps the stored list (old\nclients send the whole item without it); an empty array clears it.\nEvery id the write adds must name a live `ready` media asset of the\nsession organization, else 400; ids the item already listed are\nnot rechecked.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "mediaAssetIds,omitempty"
                    }
                  },
                  "approvalPolicy": {
                    "description": "The item's own approval policy. Optional: omitted on insert, the\nitem inherits; omitted on update, the stored value is kept;\n`inherit` on update clears an explicit value back to inherit; the\nfield does not accept null.\nA caller without Decide Content Item Approvals in the session\norganization is refused with a 403 and nothing changes when it\nsends a value that would change the stored one: on insert,\n`required` or `not_required`; on update, a value different from\nthe stored one (absent and `inherit` are one value, since the\nserver stores `inherit` as null). Sending back the unchanged stored value\nis accepted, and an omitted value on update keeps the stored one and is\nnever refused. An AI app token never carries that key. Interim: until\nthe upstream policies exist, `inherit` or absent resolves by the\norganization's plan (to `required` when the plan has publish\napproval and the writer lacks Decide Content Item Approvals,\nnarrowed by the token's scopes, to `not_required` otherwise), and\nthe item's approval source is `item` for an explicit value or\n`fallback` for `inherit` or absent.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "approvalPolicy,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "required",
                      "not_required",
                      "inherit"
                    ],
                    "x-enum-varnames": [
                      "ApprovalPolicyRequired",
                      "ApprovalPolicyNotRequired",
                      "ApprovalPolicyInherit"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Content item updated",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                      "x-order": 9
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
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
            "description": "Conflict on update. A text body means the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber; nothing changes. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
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
          "contentItems"
        ],
        "summary": "Delete a content item",
        "operationId": "deleteContentItem",
        "description": "Soft-deletes the content item. When `expectedFingerprint` is\nsupplied, the delete applies only when the stored fingerprint\nstill matches and is refused with a 409 otherwise; without it the\ndelete is unconditional. Deleting is not a tool; to take a queued\nitem out of the queue and keep it, use `retractContentItem`.\nDeleting an item that has an open `content_item_approval` request\ncloses that request as `superseded` in the same transaction:\n`decidedAt` is set to the delete time, and no `decidedBy` and no\n`note` are set. `approveRequest` and `denyRequest` on it then answer\n`409`, as for any request that is not pending, and change nothing.\n",
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "description": "Content item ID",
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
            "name": "expectedFingerprint",
            "in": "query",
            "description": "Optional optimistic-concurrency precondition for delete: the\ndelete applies only when the stored fingerprint still matches.\n",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 255
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Content item deleted"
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
            "description": "Conflict - the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber. Nothing changes.",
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
          }
        }
      }
    },
    "/api/content-items/{contentItemId}/fields": {
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "contentItems"
        ],
        "summary": "Update some fields of a content item",
        "operationId": "updateContentItemFields",
        "x-mcp": {
          "expose": true,
          "title": "Change some fields of a content item",
          "scope": "content:write",
          "description": "Changes some fields of the content item with the given ID and keeps the rest. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. Each `data` key you send replaces that key and every other stored key is kept; inside `data.extra` the same holds one level down. A key sent as null is removed (any key but `platform`). `profile`, `rowNumber`, `mediaAssetIds` and `approvalPolicy` are replaced when sent and kept when omitted. Send `expectedFingerprint` from the latest read: a stale value answers 409 and changes nothing. A retry of a call that succeeded also answers 409, because the fingerprint changed, so it never applies twice: read the item again and check whether the change is there. To mark an item ready send `data` with `approved` true; it posts only once no hold is open too (`approved` is true). The result counts as an edit the way `updateContentItem` does: when a person set the item's approval policy to `required`, or it inherits, the organization's plan has publish approval and you lack Decide Content Item Approvals, a content edit holds it, with `approved` false and a pending approval request that only a person decides in the app (no tool can approve or deny). An edit never lifts a hold. `date_promoted`, `promotion_link` and `extra[\"Approved by\"]` are recorded by the posting client and people: an AI app that changes one gets 400. An `approvalPolicy` that differs from the stored one answers 403 without Decide Content Item Approvals, so omit it. An unknown field, a value outside its type or an `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Conditionally merges the sent fields into the content item. It is\n`updateContentItem` with merge semantics, and every rule of that\noperation applies to the merged result: the closed body, the\nvalidation of changed `data` keys and of a changed `profile`, the\nresult and record keys an AI app may not change, the\n`approvalPolicy` key check, the re-resolution of approval on a\ncontent edit and the open-request invariant.\nMerge: a top-level field sent replaces the stored one and an\nomitted one is kept. `data` is merged key by key: each key sent\nreplaces the stored key, a key not sent is kept, and a key sent as\n`null` is removed (every key may be `null` except `platform`). `data.extra` is\nmerged the same way one level down. A merge never touches the\nserver-owned `Approved?` mirror. `mediaAssetIds` sent replaces the\nstored list and `[]` clears it; the assets it drops are deleted at once only for a caller who holds\nDelete Content Item and when no other unposted, unretracted item names\nthem; otherwise they are unfiled into `Blowhorn/drafts/` and lapse, a\ndrafts asset it names is filed under this item and one filed under\nanother item is refused with 400 naming it.\nConcurrency: `expectedFingerprint` is required. A value that no\nlonger matches the stored fingerprint refuses the write with a 409\nand nothing changes, so two merges never interleave. A body that\nmerges to the stored item changes nothing, opens no request and\ncloses none, and answers the item.\nAuthorization is the Edit Content Item key, as for\n`updateContentItem`.\n",
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "description": "Content item ID",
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
                "additionalProperties": false,
                "description": "Body of `updateContentItemFields`: the fields to merge into a\ncontent item. Closed like `ContentItemPayload`. A top-level field\nsent replaces the stored one and an omitted one is kept. `data` is\nmerged key by key, and `data.extra` one level down: a key sent\nreplaces the stored key, a key not sent is kept, and a key sent as\n`null` is removed. `expectedFingerprint` is required, so a merge\nnever applies over a write it did not read.\n",
                "required": [
                  "expectedFingerprint"
                ],
                "properties": {
                  "profile": {
                    "type": "string",
                    "description": "ID of the owning profile, as in `ContentItemPayload.profile`.\nOmitted keeps the stored one.\n",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "rowNumber": {
                    "type": "integer",
                    "description": "Row number of the content item, unique across the live content\nitems of the organization. Omitted keeps the stored one.\n",
                    "minimum": 1
                  },
                  "data": {
                    "description": "The `data` keys to change (`ContentItemData`). Each key sent\nreplaces the stored key, each key not sent is kept, and a key\nsent as `null` is removed. `extra` is merged the same way one\nlevel down.\n",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "type": "object",
                    "additionalProperties": true,
                    "properties": {
                      "platform": {
                        "type": "string",
                        "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                        "enum": [
                          "linkedin",
                          "x",
                          "twitter",
                          "reddit",
                          "hn",
                          "slack",
                          "bluesky",
                          "github",
                          "youtube",
                          "layer5",
                          "meshery"
                        ],
                        "x-enum-varnames": [
                          "ContentItemPlatformLinkedin",
                          "ContentItemPlatformX",
                          "ContentItemPlatformTwitter",
                          "ContentItemPlatformReddit",
                          "ContentItemPlatformHn",
                          "ContentItemPlatformSlack",
                          "ContentItemPlatformBluesky",
                          "ContentItemPlatformGithub",
                          "ContentItemPlatformYoutube",
                          "ContentItemPlatformLayer5",
                          "ContentItemPlatformMeshery"
                        ]
                      },
                      "approved": {
                        "type": "boolean",
                        "nullable": true,
                        "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                      },
                      "promote_on": {
                        "type": "string",
                        "format": "date-time",
                        "nullable": true,
                        "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                      },
                      "message_text": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                      },
                      "title": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 300,
                        "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                      },
                      "destination": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                      },
                      "encoded_post": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                      },
                      "image_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                      },
                      "video_url": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                      },
                      "gdrive_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                      },
                      "amplify": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                      },
                      "comment_on": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 2048,
                        "pattern": "^(https?://\\S+)?$",
                        "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                      },
                      "date_promoted": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                      },
                      "promotion_link": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 65535,
                        "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                      },
                      "extra": {
                        "type": "object",
                        "additionalProperties": true,
                        "nullable": true,
                        "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                        "properties": {
                          "Visibility": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Who can see the upload.",
                            "enum": [
                              "private",
                              "unlisted",
                              "public"
                            ],
                            "x-enum-varnames": [
                              "ContentItemVisibilityPrivate",
                              "ContentItemVisibilityUnlisted",
                              "ContentItemVisibilityPublic"
                            ]
                          },
                          "Short": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is a Short.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemShortYes",
                              "ContentItemShortNo"
                            ]
                          },
                          "Community": {
                            "type": "string",
                            "nullable": true,
                            "description": "YouTube only. Whether the upload is shared to the channel's community.",
                            "enum": [
                              "yes",
                              "no"
                            ],
                            "x-enum-varnames": [
                              "ContentItemCommunityYes",
                              "ContentItemCommunityNo"
                            ]
                          },
                          "Approved by": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 500,
                            "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                          }
                        }
                      }
                    }
                  },
                  "expectedFingerprint": {
                    "type": "string",
                    "description": "The fingerprint of the item as last read. Required: a value that\nno longer matches the stored fingerprint refuses the write with a\n409 and nothing changes.\n",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "mediaAssetIds": {
                    "type": "array",
                    "uniqueItems": true,
                    "maxItems": 20,
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "items": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of a media_asset in the same organization."
                    },
                    "description": "Replaces the stored list when sent, in posting order; an empty\narray clears it; omitted keeps it. Every id the write\nadds must name a live `ready` media asset of the session\norganization, else 400; ids the item already listed are not\nrechecked.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "mediaAssetIds,omitempty"
                    }
                  },
                  "approvalPolicy": {
                    "description": "As in `ContentItemPayload.approvalPolicy`: omitted keeps the\nstored value, and a caller without Decide Content Item Approvals\nthat sends a value different from the stored one is refused with\na 403.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "approvalPolicy,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "required",
                      "not_required",
                      "inherit"
                    ],
                    "x-enum-varnames": [
                      "ApprovalPolicyRequired",
                      "ApprovalPolicyNotRequired",
                      "ApprovalPolicyInherit"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Content item updated",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                      "x-order": 9
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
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
            "description": "Conflict on update. A text body means the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber; nothing changes. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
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
    "/api/content-items/{contentItemId}/retract": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "contentItems"
        ],
        "summary": "Retract a content item",
        "operationId": "retractContentItem",
        "x-mcp": {
          "expose": true,
          "title": "Take a content item back out of the queue",
          "scope": "content:write",
          "destructive": true,
          "idempotent": true,
          "description": "Takes a queued content item back out of the posting queue without deleting it, for example a post that should not go out. In one step it sets `data.approved` to false (no longer ready), holds the item (`approved` false) with a pending approval request, records who retracted it and when (`retractedBy`, `retractedByClient`, `retractedAt`) and the optional `reason`, and keeps the row. Only a person undoes it: the item is marked ready again and a person then approves its request in the app; no tool can approve. It does not remove a post that was already published, and a posting run that had already started on the item may still finish: read `data.date_promoted` afterwards. An item that is already not ready and held with a pending request (a retracted item, for one) is left as it is and answered, whatever `expectedFingerprint` says, so a retry is safe. Otherwise `expectedFingerprint` is optional, and a stale one answers 409 and changes nothing. A caller without the Retract Content Item permission gets 403. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Retracts the content item: a state change that takes it back out of\nthe posting queue and keeps the row. In one transaction the server\nsets `data.approved` to false (the item is no longer marked ready,\nso a posting client that reads only that key stops too), sets\n`approved` to false (the item is held), opens a pending\n`content_item_approval` request for it unless one is already open\n(requester the session user, `createdByClient` the caller's OAuth\nclient), records `retractedAt`, `retractedBy`, `retractedByClient`\nand `retractionReason`, and recomputes the fingerprint. Nothing else\nchanges: `date_promoted`, `promotion_link`, `mediaAssetIds`, the\npolicy and every other `data` key are kept, and the row is not\ndeleted.\nIdempotent: when the item is already not marked ready, held and has\nan open request, the call changes nothing (the retraction record\nincluded) and answers the item. This check comes before the\n`expectedFingerprint` check, so a retry of a retraction that\nsucceeded answers 200, never 409. Such an item that was never\nretracted (a held draft) gets no retraction record.\nUndo is a person's act, in this order. First the item is marked\nready again (`data.approved` true) by a content write; that is a\ncontent edit, so the item stays held and its request is replaced\nby a fresh one for the content as written. Then a person holding\nDecide Content Item Approvals approves that request\n(`approveRequest`, never a tool), which lifts the hold. Approving\nfirst and marking ready afterwards does not work under a required\npolicy: the edit holds the item again. An AI app may mark the item\nready but cannot approve, so it cannot undo its own or another's\nretraction.\nA retraction tells no platform anything: a post already published\nstays published, and a posting run that read the item before the\nretraction may still publish it and record `date_promoted`.\n`expectedFingerprint`, when sent and stale, refuses a call that\nwould change the item with a 409 and nothing changes; omitted, the retraction applies to the\nitem as it is. Authorization is the Retract Content Item key\n(Catalog Management / Content Items), carried by the\n`content:write` scope.\n",
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "description": "Content item ID",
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
                "additionalProperties": false,
                "description": "Body of `retractContentItem`. Both fields are optional, so `{}`\nretracts the item as it is.\n",
                "properties": {
                  "expectedFingerprint": {
                    "type": "string",
                    "description": "When sent, the retraction applies only while the stored\nfingerprint still matches, and is refused with a 409 otherwise\n(an item already out of the queue is answered without the\ncheck).\n",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "reason": {
                    "type": "string",
                    "description": "Why the item was taken out of the queue, shown to the person who\ndecides its request. Stored as `retractionReason`.\n",
                    "maxLength": 500
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Content item retracted, or already out of the queue and left as it was",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                      "x-order": 9
                    },
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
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
            "description": "Conflict on update. A text body means the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber; nothing changes. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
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
        "description": "Conflict - the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber. Nothing changes.",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
            }
          }
        }
      },
      "422": {
        "description": "Unprocessable - the Idempotency-Key was already used with a different request body",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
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
      "UpdateConflict": {
        "description": "Conflict on update. A text body means the stale expectedFingerprint precondition no longer matches the stored content fingerprint, or another live content item of the organization already holds the same rowNumber; nothing changes. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing changes in either case.\n",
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
      "InsertConflict": {
        "description": "Conflict on insert. The body's `code` says which: `row_number_taken` is permanent for this payload, and `idempotency_key_in_flight` is a retry whose first request with the same Idempotency-Key is still being processed. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. A body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing is inserted in any case.\n",
        "content": {
          "application/json": {
            "schema": {
              "oneOf": [
                {
                  "type": "object",
                  "description": "Body of an insert refused for a permanent conflict with the content. `code` is the machine-readable reason and `message` the sentence the caller is shown. The in-flight retry body is `IdempotencyKeyInFlightError` in v1beta2 core.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "`row_number_taken`: a live item of the organization holds the `rowNumber`.\n",
                      "enum": [
                        "row_number_taken"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    }
                  }
                },
                {
                  "type": "object",
                  "description": "A retry whose Idempotency-Key is still in flight. Nothing was created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new.",
                  "required": [
                    "code",
                    "message"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `idempotency_key_in_flight` for this body.",
                      "enum": [
                        "idempotency_key_in_flight"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    }
                  }
                },
                {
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
              ]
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
      }
    },
    "parameters": {
      "expectedFingerprint": {
        "name": "expectedFingerprint",
        "in": "query",
        "description": "Optional optimistic-concurrency precondition for delete: the\ndelete applies only when the stored fingerprint still matches.\n",
        "required": false,
        "schema": {
          "type": "string",
          "maxLength": 255
        }
      },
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
      "idempotencyKey": {
        "name": "Idempotency-Key",
        "in": "header",
        "required": false,
        "description": "Client-chosen key that makes a create safe to retry. The server keeps the organization, the user, the key, a hash of the request and the final response for 24 hours. Only a final response that is not a 5xx is stored. The server answers a 5xx only after it has rolled back the write; a 5xx it answers is not stored and releases the key's claim, so a retry with the same key is processed as new. A response the server has committed is final and is stored, even if a gateway in front of the server later fails the client's connection. A retry with the same key and the same request hash returns the stored response without creating anything again. A retry with the same key and a different request hash answers 422 and creates nothing. A retry with the same key that arrives while the earlier request with that key is still being processed answers 409 with the body `code` `idempotency_key_in_flight` and creates nothing. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. Precedence: while the first request with a key is in flight, every retry with that key answers 409 whatever its body; only once the first request has finished does a retry with a different body answer 422. The in-flight claim of a request that never finished expires 24 hours after it was taken, the same TTL as the stored response; no shorter in-flight lease applies. A retry after that expiry is processed as new. Omitted, the create is not deduplicated. Use a fresh random value (a UUID) per intended create.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "contentItemId": {
        "name": "contentItemId",
        "in": "path",
        "description": "Content item ID",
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
      "cursor": {
        "name": "cursor",
        "in": "query",
        "required": false,
        "description": "Opaque position in a cursor-paged list: the `nextCursor` of the previous page, sent back unchanged with the same filters. Omit it for the first page. A cursor is not a page number or an offset, so a row recorded while a client pages is never skipped or read twice. A cursor that the server did not issue, or one sent with different filters, answers 400 (docs/http-api-design.md, cursor paging).",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 512
        }
      },
      "limit": {
        "name": "limit",
        "in": "query",
        "required": false,
        "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor`, or an omitted one on a route that also pages by offset, ends the list.",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 500,
          "default": 100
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
        "description": "Number of items per page (canonical camelCase form).",
        "schema": {
          "type": "integer",
          "minimum": 1
        }
      },
      "pagesize": {
        "name": "pagesize",
        "in": "query",
        "description": "Number of items per page. Deprecated alias of pageSize;\ncanonical `pageSize` wins when both are present.\n",
        "deprecated": true,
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
      "ContentItem": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Content Item Schema",
        "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "profile",
          "rowNumber",
          "fingerprint",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Server-generated content item ID.",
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
          "profile": {
            "type": "string",
            "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "profile"
            },
            "x-order": 3
          },
          "rowNumber": {
            "type": "integer",
            "description": "Row number of the content item, unique across the live content items of the organization.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "db": "row_number"
            },
            "x-order": 4
          },
          "fingerprint": {
            "type": "string",
            "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "fingerprint"
            },
            "x-order": 5
          },
          "data": {
            "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "data"
            },
            "x-order": 6,
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "platform": {
                "type": "string",
                "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                "enum": [
                  "linkedin",
                  "x",
                  "twitter",
                  "reddit",
                  "hn",
                  "slack",
                  "bluesky",
                  "github",
                  "youtube",
                  "layer5",
                  "meshery"
                ],
                "x-enum-varnames": [
                  "ContentItemPlatformLinkedin",
                  "ContentItemPlatformX",
                  "ContentItemPlatformTwitter",
                  "ContentItemPlatformReddit",
                  "ContentItemPlatformHn",
                  "ContentItemPlatformSlack",
                  "ContentItemPlatformBluesky",
                  "ContentItemPlatformGithub",
                  "ContentItemPlatformYoutube",
                  "ContentItemPlatformLayer5",
                  "ContentItemPlatformMeshery"
                ]
              },
              "approved": {
                "type": "boolean",
                "nullable": true,
                "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
              },
              "promote_on": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
              },
              "message_text": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
              },
              "title": {
                "type": "string",
                "nullable": true,
                "maxLength": 300,
                "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
              },
              "destination": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
              },
              "encoded_post": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
              },
              "image_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
              },
              "video_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
              },
              "gdrive_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
              },
              "amplify": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
              },
              "comment_on": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
              },
              "date_promoted": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
              },
              "promotion_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
              },
              "extra": {
                "type": "object",
                "additionalProperties": true,
                "nullable": true,
                "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                "properties": {
                  "Visibility": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Who can see the upload.",
                    "enum": [
                      "private",
                      "unlisted",
                      "public"
                    ],
                    "x-enum-varnames": [
                      "ContentItemVisibilityPrivate",
                      "ContentItemVisibilityUnlisted",
                      "ContentItemVisibilityPublic"
                    ]
                  },
                  "Short": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is a Short.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemShortYes",
                      "ContentItemShortNo"
                    ]
                  },
                  "Community": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is shared to the channel's community.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemCommunityYes",
                      "ContentItemCommunityNo"
                    ]
                  },
                  "Approved by": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 500,
                    "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                  }
                }
              }
            }
          },
          "createdAt": {
            "description": "Timestamp of content item creation.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 7,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of last content item modification.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 8,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the content item was soft-deleted.",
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
            "x-order": 9
          },
          "createdBy": {
            "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
            "x-go-name": "CreatedBy",
            "x-oapi-codegen-extra-tags": {
              "db": "created_by",
              "json": "createdBy,omitempty"
            },
            "x-order": 10,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "mediaAssetIds": {
            "type": "array",
            "uniqueItems": true,
            "maxItems": 20,
            "x-go-type": "pq.StringArray",
            "x-go-type-import": {
              "path": "github.com/lib/pq"
            },
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "type": "string",
              "format": "uuid",
              "description": "ID of a media_asset in the same organization."
            },
            "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "media_asset_ids",
              "json": "mediaAssetIds,omitempty"
            },
            "x-order": 11
          },
          "approved": {
            "type": "boolean",
            "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
            "default": false,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "approved",
              "json": "approved"
            },
            "x-order": 12
          },
          "createdByClient": {
            "type": "string",
            "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "created_by_client",
              "json": "createdByClient,omitempty"
            },
            "x-order": 13
          },
          "approvalPolicy": {
            "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "approval_policy",
              "json": "approvalPolicy,omitempty"
            },
            "x-order": 14,
            "type": "string",
            "enum": [
              "required",
              "not_required",
              "inherit"
            ],
            "x-enum-varnames": [
              "ApprovalPolicyRequired",
              "ApprovalPolicyNotRequired",
              "ApprovalPolicyInherit"
            ]
          },
          "approvalRequired": {
            "type": "boolean",
            "readOnly": true,
            "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "approval_required",
              "json": "approvalRequired,omitempty"
            },
            "x-order": 15
          },
          "approvalPolicySource": {
            "type": "string",
            "readOnly": true,
            "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
            "enum": [
              "item",
              "workspace",
              "profile",
              "organization",
              "platform",
              "fallback"
            ],
            "x-enum-varnames": [
              "ApprovalPolicySourceItem",
              "ApprovalPolicySourceWorkspace",
              "ApprovalPolicySourceProfile",
              "ApprovalPolicySourceOrganization",
              "ApprovalPolicySourcePlatform",
              "ApprovalPolicySourceFallback"
            ],
            "x-oapi-codegen-extra-tags": {
              "db": "approval_policy_source",
              "json": "approvalPolicySource,omitempty"
            },
            "x-order": 16
          },
          "retractedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "retracted_at",
              "json": "retractedAt,omitempty"
            },
            "x-order": 17
          },
          "retractedBy": {
            "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
            "x-go-name": "RetractedBy",
            "x-oapi-codegen-extra-tags": {
              "db": "retracted_by",
              "json": "retractedBy,omitempty"
            },
            "x-order": 18,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "retractedByClient": {
            "type": "string",
            "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "retracted_by_client",
              "json": "retractedByClient,omitempty"
            },
            "x-order": 19
          },
          "retractionReason": {
            "type": "string",
            "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
            "maxLength": 500,
            "x-oapi-codegen-extra-tags": {
              "db": "retraction_reason",
              "json": "retractionReason,omitempty"
            },
            "x-order": 20
          }
        }
      },
      "ContentItemPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Payload for inserting or updating a content item (`insertContentItem`\nand `updateContentItem`). Contains only client-settable fields, and it\nis closed: a server refuses a field it does not declare with a 400 and\nwrites nothing. The owning `organizationId` (derived from the\nauthenticated session), the server-computed `fingerprint`, the\nserver-set `createdByClient`, `approved` (set only by\n`approveRequest` in the request construct), the server-computed\n`approvalRequired` and `approvalPolicySource`, the retraction record\n(set only by `retractContentItem`) and the server-generated\n`createdAt` / `updatedAt` timestamps are intentionally excluded.\n`approvalPolicy` is the one approval field a write carries; a caller\nwithout Decide Content Item Approvals may send only the stored value,\nor omit it (docs/content-item-contract.md, Approval policy).\n",
        "required": [
          "profile"
        ],
        "properties": {
          "id": {
            "description": "Existing content item ID for updates; ignored on insert.",
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "profile": {
            "type": "string",
            "description": "ID of the owning profile: a live profile of the session\norganization. A write that sets it, or changes it, to a value\nthat names no such profile is refused with a 400; a write that\nsends back the stored value is never refused for it.\n",
            "minLength": 1,
            "maxLength": 255
          },
          "rowNumber": {
            "type": "integer",
            "description": "Row number of the content item, unique across the live content\nitems of the organization. Optional: omitted on insert, the\nserver assigns the next row number of the organization; omitted\non update, the stored row number is kept.\n",
            "minimum": 1
          },
          "data": {
            "description": "The content values (`ContentItemData`). On insert, the item's\nvalues; on update, a sent `data` replaces the stored blob whole\nand an omitted one keeps it.\n",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "platform": {
                "type": "string",
                "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                "enum": [
                  "linkedin",
                  "x",
                  "twitter",
                  "reddit",
                  "hn",
                  "slack",
                  "bluesky",
                  "github",
                  "youtube",
                  "layer5",
                  "meshery"
                ],
                "x-enum-varnames": [
                  "ContentItemPlatformLinkedin",
                  "ContentItemPlatformX",
                  "ContentItemPlatformTwitter",
                  "ContentItemPlatformReddit",
                  "ContentItemPlatformHn",
                  "ContentItemPlatformSlack",
                  "ContentItemPlatformBluesky",
                  "ContentItemPlatformGithub",
                  "ContentItemPlatformYoutube",
                  "ContentItemPlatformLayer5",
                  "ContentItemPlatformMeshery"
                ]
              },
              "approved": {
                "type": "boolean",
                "nullable": true,
                "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
              },
              "promote_on": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
              },
              "message_text": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
              },
              "title": {
                "type": "string",
                "nullable": true,
                "maxLength": 300,
                "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
              },
              "destination": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
              },
              "encoded_post": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
              },
              "image_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
              },
              "video_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
              },
              "gdrive_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
              },
              "amplify": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
              },
              "comment_on": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
              },
              "date_promoted": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
              },
              "promotion_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
              },
              "extra": {
                "type": "object",
                "additionalProperties": true,
                "nullable": true,
                "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                "properties": {
                  "Visibility": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Who can see the upload.",
                    "enum": [
                      "private",
                      "unlisted",
                      "public"
                    ],
                    "x-enum-varnames": [
                      "ContentItemVisibilityPrivate",
                      "ContentItemVisibilityUnlisted",
                      "ContentItemVisibilityPublic"
                    ]
                  },
                  "Short": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is a Short.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemShortYes",
                      "ContentItemShortNo"
                    ]
                  },
                  "Community": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is shared to the channel's community.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemCommunityYes",
                      "ContentItemCommunityNo"
                    ]
                  },
                  "Approved by": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 500,
                    "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                  }
                }
              }
            }
          },
          "expectedFingerprint": {
            "type": "string",
            "description": "Optimistic-concurrency precondition for update: when supplied,\nthe update applies only when the stored fingerprint still\nmatches, and is refused with a 409 otherwise. Ignored on\ninsert.\n",
            "maxLength": 255
          },
          "mediaAssetIds": {
            "type": "array",
            "uniqueItems": true,
            "maxItems": 20,
            "x-go-type": "pq.StringArray",
            "x-go-type-import": {
              "path": "github.com/lib/pq"
            },
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "type": "string",
              "format": "uuid",
              "description": "ID of a media_asset in the same organization."
            },
            "description": "The media assets the item posts, in posting order. Omitted on\ninsert means none; omitted on update keeps the stored list (old\nclients send the whole item without it); an empty array clears it.\nEvery id the write adds must name a live `ready` media asset of the\nsession organization, else 400; ids the item already listed are\nnot rechecked.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "mediaAssetIds,omitempty"
            }
          },
          "approvalPolicy": {
            "description": "The item's own approval policy. Optional: omitted on insert, the\nitem inherits; omitted on update, the stored value is kept;\n`inherit` on update clears an explicit value back to inherit; the\nfield does not accept null.\nA caller without Decide Content Item Approvals in the session\norganization is refused with a 403 and nothing changes when it\nsends a value that would change the stored one: on insert,\n`required` or `not_required`; on update, a value different from\nthe stored one (absent and `inherit` are one value, since the\nserver stores `inherit` as null). Sending back the unchanged stored value\nis accepted, and an omitted value on update keeps the stored one and is\nnever refused. An AI app token never carries that key. Interim: until\nthe upstream policies exist, `inherit` or absent resolves by the\norganization's plan (to `required` when the plan has publish\napproval and the writer lacks Decide Content Item Approvals,\nnarrowed by the token's scopes, to `not_required` otherwise), and\nthe item's approval source is `item` for an explicit value or\n`fallback` for `inherit` or absent.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "approvalPolicy,omitempty"
            },
            "type": "string",
            "enum": [
              "required",
              "not_required",
              "inherit"
            ],
            "x-enum-varnames": [
              "ApprovalPolicyRequired",
              "ApprovalPolicyNotRequired",
              "ApprovalPolicyInherit"
            ]
          }
        }
      },
      "ContentItemFieldsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Body of `updateContentItemFields`: the fields to merge into a\ncontent item. Closed like `ContentItemPayload`. A top-level field\nsent replaces the stored one and an omitted one is kept. `data` is\nmerged key by key, and `data.extra` one level down: a key sent\nreplaces the stored key, a key not sent is kept, and a key sent as\n`null` is removed. `expectedFingerprint` is required, so a merge\nnever applies over a write it did not read.\n",
        "required": [
          "expectedFingerprint"
        ],
        "properties": {
          "profile": {
            "type": "string",
            "description": "ID of the owning profile, as in `ContentItemPayload.profile`.\nOmitted keeps the stored one.\n",
            "minLength": 1,
            "maxLength": 255
          },
          "rowNumber": {
            "type": "integer",
            "description": "Row number of the content item, unique across the live content\nitems of the organization. Omitted keeps the stored one.\n",
            "minimum": 1
          },
          "data": {
            "description": "The `data` keys to change (`ContentItemData`). Each key sent\nreplaces the stored key, each key not sent is kept, and a key\nsent as `null` is removed. `extra` is merged the same way one\nlevel down.\n",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "platform": {
                "type": "string",
                "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                "enum": [
                  "linkedin",
                  "x",
                  "twitter",
                  "reddit",
                  "hn",
                  "slack",
                  "bluesky",
                  "github",
                  "youtube",
                  "layer5",
                  "meshery"
                ],
                "x-enum-varnames": [
                  "ContentItemPlatformLinkedin",
                  "ContentItemPlatformX",
                  "ContentItemPlatformTwitter",
                  "ContentItemPlatformReddit",
                  "ContentItemPlatformHn",
                  "ContentItemPlatformSlack",
                  "ContentItemPlatformBluesky",
                  "ContentItemPlatformGithub",
                  "ContentItemPlatformYoutube",
                  "ContentItemPlatformLayer5",
                  "ContentItemPlatformMeshery"
                ]
              },
              "approved": {
                "type": "boolean",
                "nullable": true,
                "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
              },
              "promote_on": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
              },
              "message_text": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
              },
              "title": {
                "type": "string",
                "nullable": true,
                "maxLength": 300,
                "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
              },
              "destination": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
              },
              "encoded_post": {
                "type": "string",
                "nullable": true,
                "maxLength": 40000,
                "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
              },
              "image_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
              },
              "video_url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
              },
              "gdrive_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
              },
              "amplify": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
              },
              "comment_on": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "pattern": "^(https?://\\S+)?$",
                "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
              },
              "date_promoted": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
              },
              "promotion_link": {
                "type": "string",
                "nullable": true,
                "maxLength": 65535,
                "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
              },
              "extra": {
                "type": "object",
                "additionalProperties": true,
                "nullable": true,
                "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                "properties": {
                  "Visibility": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Who can see the upload.",
                    "enum": [
                      "private",
                      "unlisted",
                      "public"
                    ],
                    "x-enum-varnames": [
                      "ContentItemVisibilityPrivate",
                      "ContentItemVisibilityUnlisted",
                      "ContentItemVisibilityPublic"
                    ]
                  },
                  "Short": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is a Short.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemShortYes",
                      "ContentItemShortNo"
                    ]
                  },
                  "Community": {
                    "type": "string",
                    "nullable": true,
                    "description": "YouTube only. Whether the upload is shared to the channel's community.",
                    "enum": [
                      "yes",
                      "no"
                    ],
                    "x-enum-varnames": [
                      "ContentItemCommunityYes",
                      "ContentItemCommunityNo"
                    ]
                  },
                  "Approved by": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 500,
                    "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                  }
                }
              }
            }
          },
          "expectedFingerprint": {
            "type": "string",
            "description": "The fingerprint of the item as last read. Required: a value that\nno longer matches the stored fingerprint refuses the write with a\n409 and nothing changes.\n",
            "minLength": 1,
            "maxLength": 255
          },
          "mediaAssetIds": {
            "type": "array",
            "uniqueItems": true,
            "maxItems": 20,
            "x-go-type": "pq.StringArray",
            "x-go-type-import": {
              "path": "github.com/lib/pq"
            },
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "type": "string",
              "format": "uuid",
              "description": "ID of a media_asset in the same organization."
            },
            "description": "Replaces the stored list when sent, in posting order; an empty\narray clears it; omitted keeps it. Every id the write\nadds must name a live `ready` media asset of the session\norganization, else 400; ids the item already listed are not\nrechecked.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "mediaAssetIds,omitempty"
            }
          },
          "approvalPolicy": {
            "description": "As in `ContentItemPayload.approvalPolicy`: omitted keeps the\nstored value, and a caller without Decide Content Item Approvals\nthat sends a value different from the stored one is refused with\na 403.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "approvalPolicy,omitempty"
            },
            "type": "string",
            "enum": [
              "required",
              "not_required",
              "inherit"
            ],
            "x-enum-varnames": [
              "ApprovalPolicyRequired",
              "ApprovalPolicyNotRequired",
              "ApprovalPolicyInherit"
            ]
          }
        }
      },
      "ContentItemRetractPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Body of `retractContentItem`. Both fields are optional, so `{}`\nretracts the item as it is.\n",
        "properties": {
          "expectedFingerprint": {
            "type": "string",
            "description": "When sent, the retraction applies only while the stored\nfingerprint still matches, and is refused with a 409 otherwise\n(an item already out of the queue is answered without the\ncheck).\n",
            "minLength": 1,
            "maxLength": 255
          },
          "reason": {
            "type": "string",
            "description": "Why the item was taken out of the queue, shown to the person who\ndecides its request. Stored as `retractionReason`.\n",
            "maxLength": 500
          }
        }
      },
      "ContentItemData": {
        "type": "object",
        "additionalProperties": true,
        "description": "The content values of one item: the keys the posting client reads to\ndecide whether and how to post it. Key names are the posting\nclient's own published spellings (snake_case), the wire contract of\nstored items, so they are kept as they are. No key is required: an\nitem without a supported `platform` is never posted, and one without\n`approved` true is a draft.\nWho writes which key:\n- Writer keys, any writer, an AI app included: `platform`,\n  `message_text`, `title`, `destination`, `encoded_post`,\n  `image_url`, `video_url`, `gdrive_link`, `amplify`, `comment_on`,\n  `promote_on`, `approved` (marked ready, the first of the two\n  posting gates) and the YouTube settings in `extra`.\n- Result keys, written by the posting client when it posts:\n  `date_promoted` and `promotion_link`. An AI app may send them only\n  as stored.\n- Record key, written when a person marks an item ready in the app:\n  `extra[\"Approved by\"]`. An AI app may send it only as stored.\n- Server-owned: `Approved?`, the mirror of the typed `approved`; the\n  server replaces whatever a client sends under it on every write.\nKeys outside the typed set are kept as given and the posting client\nreads them as part of `extra`; new writers put such values under\n`extra`. A typed key sent as `null` is the same as absent; in a\nmerge (`updateContentItemFields`) it removes the key.\n",
        "properties": {
          "platform": {
            "type": "string",
            "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
            "enum": [
              "linkedin",
              "x",
              "twitter",
              "reddit",
              "hn",
              "slack",
              "bluesky",
              "github",
              "youtube",
              "layer5",
              "meshery"
            ],
            "x-enum-varnames": [
              "ContentItemPlatformLinkedin",
              "ContentItemPlatformX",
              "ContentItemPlatformTwitter",
              "ContentItemPlatformReddit",
              "ContentItemPlatformHn",
              "ContentItemPlatformSlack",
              "ContentItemPlatformBluesky",
              "ContentItemPlatformGithub",
              "ContentItemPlatformYoutube",
              "ContentItemPlatformLayer5",
              "ContentItemPlatformMeshery"
            ]
          },
          "approved": {
            "type": "boolean",
            "nullable": true,
            "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
          },
          "promote_on": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
          },
          "message_text": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
          },
          "title": {
            "type": "string",
            "nullable": true,
            "maxLength": 300,
            "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
          },
          "destination": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
          },
          "encoded_post": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
          },
          "image_url": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "pattern": "^(https?://\\S+)?$",
            "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
          },
          "video_url": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "pattern": "^(https?://\\S+)?$",
            "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
          },
          "gdrive_link": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "pattern": "^(https?://\\S+)?$",
            "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
          },
          "amplify": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
          },
          "comment_on": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "pattern": "^(https?://\\S+)?$",
            "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
          },
          "date_promoted": {
            "type": "string",
            "nullable": true,
            "maxLength": 65535,
            "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
          },
          "promotion_link": {
            "type": "string",
            "nullable": true,
            "maxLength": 65535,
            "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
          },
          "extra": {
            "type": "object",
            "additionalProperties": true,
            "nullable": true,
            "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
            "properties": {
              "Visibility": {
                "type": "string",
                "nullable": true,
                "description": "YouTube only. Who can see the upload.",
                "enum": [
                  "private",
                  "unlisted",
                  "public"
                ],
                "x-enum-varnames": [
                  "ContentItemVisibilityPrivate",
                  "ContentItemVisibilityUnlisted",
                  "ContentItemVisibilityPublic"
                ]
              },
              "Short": {
                "type": "string",
                "nullable": true,
                "description": "YouTube only. Whether the upload is a Short.",
                "enum": [
                  "yes",
                  "no"
                ],
                "x-enum-varnames": [
                  "ContentItemShortYes",
                  "ContentItemShortNo"
                ]
              },
              "Community": {
                "type": "string",
                "nullable": true,
                "description": "YouTube only. Whether the upload is shared to the channel's community.",
                "enum": [
                  "yes",
                  "no"
                ],
                "x-enum-varnames": [
                  "ContentItemCommunityYes",
                  "ContentItemCommunityNo"
                ]
              },
              "Approved by": {
                "type": "string",
                "nullable": true,
                "maxLength": 500,
                "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
              }
            }
          }
        }
      },
      "ContentItemDataExtra": {
        "type": "object",
        "additionalProperties": true,
        "nullable": true,
        "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
        "properties": {
          "Visibility": {
            "type": "string",
            "nullable": true,
            "description": "YouTube only. Who can see the upload.",
            "enum": [
              "private",
              "unlisted",
              "public"
            ],
            "x-enum-varnames": [
              "ContentItemVisibilityPrivate",
              "ContentItemVisibilityUnlisted",
              "ContentItemVisibilityPublic"
            ]
          },
          "Short": {
            "type": "string",
            "nullable": true,
            "description": "YouTube only. Whether the upload is a Short.",
            "enum": [
              "yes",
              "no"
            ],
            "x-enum-varnames": [
              "ContentItemShortYes",
              "ContentItemShortNo"
            ]
          },
          "Community": {
            "type": "string",
            "nullable": true,
            "description": "YouTube only. Whether the upload is shared to the channel's community.",
            "enum": [
              "yes",
              "no"
            ],
            "x-enum-varnames": [
              "ContentItemCommunityYes",
              "ContentItemCommunityNo"
            ]
          },
          "Approved by": {
            "type": "string",
            "nullable": true,
            "maxLength": 500,
            "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
          }
        }
      },
      "ContentItemPlatform": {
        "type": "string",
        "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
        "enum": [
          "linkedin",
          "x",
          "twitter",
          "reddit",
          "hn",
          "slack",
          "bluesky",
          "github",
          "youtube",
          "layer5",
          "meshery"
        ],
        "x-enum-varnames": [
          "ContentItemPlatformLinkedin",
          "ContentItemPlatformX",
          "ContentItemPlatformTwitter",
          "ContentItemPlatformReddit",
          "ContentItemPlatformHn",
          "ContentItemPlatformSlack",
          "ContentItemPlatformBluesky",
          "ContentItemPlatformGithub",
          "ContentItemPlatformYoutube",
          "ContentItemPlatformLayer5",
          "ContentItemPlatformMeshery"
        ]
      },
      "ApprovalPolicy": {
        "type": "string",
        "description": "Whether an item needs a person's approval before it runs. `required`\nand `not_required` are explicit and win over every higher-level\nsetting. `inherit`, and an absent value, inherit from higher-level\nsettings (platform, workspace, profile). When no level\nsets a value, approval is required (fail closed). The effective result is\nresolved at insert, again at each content edit, and again when the\nstored value changes. AI apps can never set\n`approved`; this value only says whether approval is needed.\nInterim: until the upstream platform, workspace and profile policies\nexist, `inherit` and an absent value resolve with approval source\n`fallback`, by the organization's plan: to `required` when the plan has\npublish approval and the writer lacks Decide Content Item Approvals\n(read in the session organization, narrowed by the token's scopes),\nand to `not_required` otherwise, a person holding the key included. The\nuser preference `agentsActWithoutApproval` is not consulted during the\ninterim.\n",
        "enum": [
          "required",
          "not_required",
          "inherit"
        ],
        "x-enum-varnames": [
          "ApprovalPolicyRequired",
          "ApprovalPolicyNotRequired",
          "ApprovalPolicyInherit"
        ]
      },
      "ContentItemInsertConflict": {
        "type": "object",
        "description": "Body of an insert refused for a permanent conflict with the content. `code` is the machine-readable reason and `message` the sentence the caller is shown. The in-flight retry body is `IdempotencyKeyInFlightError` in v1beta2 core.",
        "additionalProperties": false,
        "required": [
          "code",
          "message"
        ],
        "properties": {
          "code": {
            "type": "string",
            "description": "`row_number_taken`: a live item of the organization holds the `rowNumber`.\n",
            "enum": [
              "row_number_taken"
            ]
          },
          "message": {
            "type": "string",
            "minLength": 1,
            "description": "The sentence the caller is shown."
          }
        }
      },
      "ContentItemPage": {
        "type": "object",
        "description": "Paginated collection of content items.",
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
          "contentItems": {
            "type": "array",
            "items": {
              "x-go-type": "ContentItem",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Content Item Schema",
              "description": "Server-returned content item as persisted by the owning service.\nContent items carry a row number and a server-computed fingerprint over\ntheir canonical values; updates are conditional on the fingerprint the\nwriter read, so stale writes are refused rather than silently applied.\n`data` is typed by `ContentItemData` (the keys the posting client reads).\nA retracted item keeps its row and records who retracted it. See\ndocs/content-item-contract.md.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "profile",
                "rowNumber",
                "fingerprint",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "description": "Server-generated content item ID.",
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
                "profile": {
                  "type": "string",
                  "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "profile"
                  },
                  "x-order": 3
                },
                "rowNumber": {
                  "type": "integer",
                  "description": "Row number of the content item, unique across the live content items of the organization.",
                  "minimum": 1,
                  "x-oapi-codegen-extra-tags": {
                    "db": "row_number"
                  },
                  "x-order": 4
                },
                "fingerprint": {
                  "type": "string",
                  "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "fingerprint"
                  },
                  "x-order": 5
                },
                "data": {
                  "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "data"
                  },
                  "x-order": 6,
                  "type": "object",
                  "additionalProperties": true,
                  "properties": {
                    "platform": {
                      "type": "string",
                      "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                      "enum": [
                        "linkedin",
                        "x",
                        "twitter",
                        "reddit",
                        "hn",
                        "slack",
                        "bluesky",
                        "github",
                        "youtube",
                        "layer5",
                        "meshery"
                      ],
                      "x-enum-varnames": [
                        "ContentItemPlatformLinkedin",
                        "ContentItemPlatformX",
                        "ContentItemPlatformTwitter",
                        "ContentItemPlatformReddit",
                        "ContentItemPlatformHn",
                        "ContentItemPlatformSlack",
                        "ContentItemPlatformBluesky",
                        "ContentItemPlatformGithub",
                        "ContentItemPlatformYoutube",
                        "ContentItemPlatformLayer5",
                        "ContentItemPlatformMeshery"
                      ]
                    },
                    "approved": {
                      "type": "boolean",
                      "nullable": true,
                      "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                    },
                    "promote_on": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                    },
                    "message_text": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 40000,
                      "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                    },
                    "title": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 300,
                      "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                    },
                    "destination": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                    },
                    "encoded_post": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 40000,
                      "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                    },
                    "image_url": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "pattern": "^(https?://\\S+)?$",
                      "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                    },
                    "video_url": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "pattern": "^(https?://\\S+)?$",
                      "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                    },
                    "gdrive_link": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "pattern": "^(https?://\\S+)?$",
                      "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                    },
                    "amplify": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                    },
                    "comment_on": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "pattern": "^(https?://\\S+)?$",
                      "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                    },
                    "date_promoted": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 65535,
                      "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                    },
                    "promotion_link": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 65535,
                      "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                    },
                    "extra": {
                      "type": "object",
                      "additionalProperties": true,
                      "nullable": true,
                      "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                      "properties": {
                        "Visibility": {
                          "type": "string",
                          "nullable": true,
                          "description": "YouTube only. Who can see the upload.",
                          "enum": [
                            "private",
                            "unlisted",
                            "public"
                          ],
                          "x-enum-varnames": [
                            "ContentItemVisibilityPrivate",
                            "ContentItemVisibilityUnlisted",
                            "ContentItemVisibilityPublic"
                          ]
                        },
                        "Short": {
                          "type": "string",
                          "nullable": true,
                          "description": "YouTube only. Whether the upload is a Short.",
                          "enum": [
                            "yes",
                            "no"
                          ],
                          "x-enum-varnames": [
                            "ContentItemShortYes",
                            "ContentItemShortNo"
                          ]
                        },
                        "Community": {
                          "type": "string",
                          "nullable": true,
                          "description": "YouTube only. Whether the upload is shared to the channel's community.",
                          "enum": [
                            "yes",
                            "no"
                          ],
                          "x-enum-varnames": [
                            "ContentItemCommunityYes",
                            "ContentItemCommunityNo"
                          ]
                        },
                        "Approved by": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 500,
                          "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                        }
                      }
                    }
                  }
                },
                "createdAt": {
                  "description": "Timestamp of content item creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 7,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of last content item modification.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the content item was soft-deleted.",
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
                  "x-order": 9
                },
                "createdBy": {
                  "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                  "x-go-name": "CreatedBy",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_by",
                    "json": "createdBy,omitempty"
                  },
                  "x-order": 10,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "mediaAssetIds": {
                  "type": "array",
                  "uniqueItems": true,
                  "maxItems": 20,
                  "x-go-type": "pq.StringArray",
                  "x-go-type-import": {
                    "path": "github.com/lib/pq"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "items": {
                    "type": "string",
                    "format": "uuid",
                    "description": "ID of a media_asset in the same organization."
                  },
                  "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "media_asset_ids",
                    "json": "mediaAssetIds,omitempty"
                  },
                  "x-order": 11
                },
                "approved": {
                  "type": "boolean",
                  "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                  "default": false,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "approved",
                    "json": "approved"
                  },
                  "x-order": 12
                },
                "createdByClient": {
                  "type": "string",
                  "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_by_client",
                    "json": "createdByClient,omitempty"
                  },
                  "x-order": 13
                },
                "approvalPolicy": {
                  "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "approval_policy",
                    "json": "approvalPolicy,omitempty"
                  },
                  "x-order": 14,
                  "type": "string",
                  "enum": [
                    "required",
                    "not_required",
                    "inherit"
                  ],
                  "x-enum-varnames": [
                    "ApprovalPolicyRequired",
                    "ApprovalPolicyNotRequired",
                    "ApprovalPolicyInherit"
                  ]
                },
                "approvalRequired": {
                  "type": "boolean",
                  "readOnly": true,
                  "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "approval_required",
                    "json": "approvalRequired,omitempty"
                  },
                  "x-order": 15
                },
                "approvalPolicySource": {
                  "type": "string",
                  "readOnly": true,
                  "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                  "enum": [
                    "item",
                    "workspace",
                    "profile",
                    "organization",
                    "platform",
                    "fallback"
                  ],
                  "x-enum-varnames": [
                    "ApprovalPolicySourceItem",
                    "ApprovalPolicySourceWorkspace",
                    "ApprovalPolicySourceProfile",
                    "ApprovalPolicySourceOrganization",
                    "ApprovalPolicySourcePlatform",
                    "ApprovalPolicySourceFallback"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "db": "approval_policy_source",
                    "json": "approvalPolicySource,omitempty"
                  },
                  "x-order": 16
                },
                "retractedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "retracted_at",
                    "json": "retractedAt,omitempty"
                  },
                  "x-order": 17
                },
                "retractedBy": {
                  "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                  "x-go-name": "RetractedBy",
                  "x-oapi-codegen-extra-tags": {
                    "db": "retracted_by",
                    "json": "retractedBy,omitempty"
                  },
                  "x-order": 18,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "retractedByClient": {
                  "type": "string",
                  "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "retracted_by_client",
                    "json": "retractedByClient,omitempty"
                  },
                  "x-order": 19
                },
                "retractionReason": {
                  "type": "string",
                  "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                  "maxLength": 500,
                  "x-oapi-codegen-extra-tags": {
                    "db": "retraction_reason",
                    "json": "retractionReason,omitempty"
                  },
                  "x-order": 20
                }
              }
            },
            "description": "Content items included on this page of results."
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "x-omitempty": true,
            "maxLength": 512,
            "description": "Opaque keyset cursor for the next page when paged with `cursor` or `limit`. Send it back unchanged as `cursor` with the same filters; null or omitted on the last cursor page, and omitted in offset mode."
          }
        }
      },
      "ContentItemPreviewSurface": {
        "type": "string",
        "description": "The surface of one destination: `post` for a new post, `reply` for a\ncomment on a target (`comment_on`), or `engagement` for a promotional\naction on a target (`amplify`).\n",
        "enum": [
          "post",
          "reply",
          "engagement"
        ],
        "x-enum-varnames": [
          "ContentItemPreviewSurfacePost",
          "ContentItemPreviewSurfaceReply",
          "ContentItemPreviewSurfaceEngagement"
        ]
      },
      "ContentItemPreviewSegment": {
        "type": "object",
        "additionalProperties": false,
        "description": "One text segment of a Rendition, after the posting module's own\nsplit. A post that the platform splits into a thread has one segment\nper thread post, in posting order.\n",
        "required": [
          "index",
          "text"
        ],
        "properties": {
          "index": {
            "type": "integer",
            "minimum": 0,
            "description": "Zero-based position of this segment in posting order.",
            "x-order": 1
          },
          "text": {
            "type": "string",
            "maxLength": 40000,
            "description": "The text Blowhorn will put in this segment, exactly as the posting module splits it.",
            "x-order": 2
          }
        }
      },
      "ContentItemPreviewMediaItem": {
        "type": "object",
        "additionalProperties": false,
        "description": "One file a Rendition attaches. A file from `mediaAssetIds` is named\nby `assetId`; a file from `image_url`, `video_url` or `gdrive_link`\nis given by `url`.\n",
        "required": [
          "kind"
        ],
        "properties": {
          "kind": {
            "type": "string",
            "description": "Whether this file is an image or a video. `unknown` when media is\npresent but its type was not determined offline (for example an\nuploaded asset id or a Google Drive link with no type hint).\n",
            "enum": [
              "image",
              "video",
              "unknown"
            ],
            "x-enum-varnames": [
              "ContentItemPreviewMediaItemKindImage",
              "ContentItemPreviewMediaItemKindVideo",
              "ContentItemPreviewMediaItemKindUnknown"
            ],
            "x-order": 1
          },
          "assetId": {
            "nullable": true,
            "allOf": [
              {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            ],
            "description": "ID of the media asset, when the file comes from `mediaAssetIds`.",
            "x-order": 2
          },
          "url": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The media link the posting module will attach, when the file comes from `image_url`, `video_url` or `gdrive_link`.",
            "x-order": 3
          }
        }
      },
      "ContentItemPreviewMedia": {
        "type": "object",
        "additionalProperties": false,
        "description": "The media a Rendition carries for its destination, taken from the\nitem's `mediaAssetIds`, `image_url`, `video_url` or `gdrive_link`.\n`items` lists every file in posting order; `kind` and `url` describe\nthe first one.\n",
        "required": [
          "kind"
        ],
        "properties": {
          "kind": {
            "type": "string",
            "description": "Which media the destination attaches. `none` when it attaches none.\n`unknown` when media is present but its type was not determined\noffline (for example an uploaded asset id or a Google Drive link\nwith no type hint).\n",
            "enum": [
              "none",
              "image",
              "video",
              "unknown"
            ],
            "x-enum-varnames": [
              "ContentItemPreviewMediaKindNone",
              "ContentItemPreviewMediaKindImage",
              "ContentItemPreviewMediaKindVideo",
              "ContentItemPreviewMediaKindUnknown"
            ],
            "x-order": 1
          },
          "url": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The media link the posting module will attach. Absent or `null` when `kind` is `none` or the first file is a media asset.",
            "x-order": 2
          },
          "items": {
            "type": "array",
            "maxItems": 20,
            "description": "The files the destination attaches, in posting order. Absent or empty when `kind` is `none`.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One file a Rendition attaches. A file from `mediaAssetIds` is named\nby `assetId`; a file from `image_url`, `video_url` or `gdrive_link`\nis given by `url`.\n",
              "required": [
                "kind"
              ],
              "properties": {
                "kind": {
                  "type": "string",
                  "description": "Whether this file is an image or a video. `unknown` when media is\npresent but its type was not determined offline (for example an\nuploaded asset id or a Google Drive link with no type hint).\n",
                  "enum": [
                    "image",
                    "video",
                    "unknown"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPreviewMediaItemKindImage",
                    "ContentItemPreviewMediaItemKindVideo",
                    "ContentItemPreviewMediaItemKindUnknown"
                  ],
                  "x-order": 1
                },
                "assetId": {
                  "nullable": true,
                  "allOf": [
                    {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  ],
                  "description": "ID of the media asset, when the file comes from `mediaAssetIds`.",
                  "x-order": 2
                },
                "url": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 2048,
                  "description": "The media link the posting module will attach, when the file comes from `image_url`, `video_url` or `gdrive_link`.",
                  "x-order": 3
                }
              }
            },
            "x-order": 3
          }
        }
      },
      "ContentItemLinkCardType": {
        "type": "string",
        "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
        "enum": [
          "none",
          "summary",
          "summary_large_image",
          "thumbnail",
          "unfurl"
        ],
        "x-enum-varnames": [
          "ContentItemLinkCardTypeNone",
          "ContentItemLinkCardTypeSummary",
          "ContentItemLinkCardTypeSummaryLargeImage",
          "ContentItemLinkCardTypeThumbnail",
          "ContentItemLinkCardTypeUnfurl"
        ]
      },
      "ContentItemLinkImage": {
        "type": "object",
        "additionalProperties": false,
        "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
        "required": [
          "url"
        ],
        "properties": {
          "url": {
            "type": "string",
            "maxLength": 2097152,
            "description": "The image location, an http or https URL or a `data:` URL.",
            "x-order": 1
          },
          "width": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Probed width in pixels. `null` when the image could not be probed.",
            "x-order": 2
          },
          "height": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Probed height in pixels. `null` when the image could not be probed.",
            "x-order": 3
          },
          "contentType": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "Probed media type, for example `image/png`.",
            "x-order": 4
          },
          "bytes": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Size of the image in bytes.",
            "x-order": 5
          },
          "alt": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "Alternative text the page gives for the image.",
            "x-order": 6
          }
        }
      },
      "ContentItemPreviewIssue": {
        "type": "object",
        "additionalProperties": false,
        "description": "One problem found in a link preview, such as a missing image or a\ntitle the page does not give.\n",
        "required": [
          "code",
          "severity"
        ],
        "properties": {
          "code": {
            "type": "string",
            "description": "What is wrong with the link preview.",
            "enum": [
              "missing_image",
              "http_image",
              "image_too_small",
              "wrong_ratio",
              "missing_title",
              "missing_description",
              "fetch_failed"
            ],
            "x-enum-varnames": [
              "ContentItemPreviewIssueCodeMissingImage",
              "ContentItemPreviewIssueCodeHttpImage",
              "ContentItemPreviewIssueCodeImageTooSmall",
              "ContentItemPreviewIssueCodeWrongRatio",
              "ContentItemPreviewIssueCodeMissingTitle",
              "ContentItemPreviewIssueCodeMissingDescription",
              "ContentItemPreviewIssueCodeFetchFailed"
            ],
            "x-order": 1
          },
          "severity": {
            "type": "string",
            "description": "How much the issue changes what the platform shows.",
            "enum": [
              "error",
              "warning",
              "info"
            ],
            "x-enum-varnames": [
              "ContentItemPreviewIssueSeverityError",
              "ContentItemPreviewIssueSeverityWarning",
              "ContentItemPreviewIssueSeverityInfo"
            ],
            "x-order": 2
          },
          "message": {
            "type": "string",
            "maxLength": 2048,
            "description": "A short human-readable statement of the issue.",
            "x-order": 3
          },
          "platforms": {
            "type": "array",
            "description": "The platforms the issue affects. Empty or absent means every platform.",
            "items": {
              "type": "string",
              "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
              "enum": [
                "linkedin",
                "x",
                "twitter",
                "reddit",
                "hn",
                "slack",
                "bluesky",
                "github",
                "youtube",
                "layer5",
                "meshery"
              ],
              "x-enum-varnames": [
                "ContentItemPlatformLinkedin",
                "ContentItemPlatformX",
                "ContentItemPlatformTwitter",
                "ContentItemPlatformReddit",
                "ContentItemPlatformHn",
                "ContentItemPlatformSlack",
                "ContentItemPlatformBluesky",
                "ContentItemPlatformGithub",
                "ContentItemPlatformYoutube",
                "ContentItemPlatformLayer5",
                "ContentItemPlatformMeshery"
              ]
            },
            "x-order": 4
          },
          "fixSnippet": {
            "type": "string",
            "nullable": true,
            "maxLength": 4096,
            "description": "An optional markup snippet that fixes the issue, for example the missing meta tag.",
            "x-order": 5
          }
        }
      },
      "ContentItemResolvedCard": {
        "type": "object",
        "additionalProperties": false,
        "description": "The link card as one platform resolves it from the fetched\nmetadata: the card type, and the title, description, image and\ndomain that platform will show after its own fallbacks and\ntruncation.\n",
        "required": [
          "platform",
          "cardType"
        ],
        "properties": {
          "platform": {
            "type": "string",
            "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
            "enum": [
              "linkedin",
              "x",
              "twitter",
              "reddit",
              "hn",
              "slack",
              "bluesky",
              "github",
              "youtube",
              "layer5",
              "meshery"
            ],
            "x-enum-varnames": [
              "ContentItemPlatformLinkedin",
              "ContentItemPlatformX",
              "ContentItemPlatformTwitter",
              "ContentItemPlatformReddit",
              "ContentItemPlatformHn",
              "ContentItemPlatformSlack",
              "ContentItemPlatformBluesky",
              "ContentItemPlatformGithub",
              "ContentItemPlatformYoutube",
              "ContentItemPlatformLayer5",
              "ContentItemPlatformMeshery"
            ],
            "x-order": 1
          },
          "cardType": {
            "x-order": 2,
            "type": "string",
            "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
            "enum": [
              "none",
              "summary",
              "summary_large_image",
              "thumbnail",
              "unfurl"
            ],
            "x-enum-varnames": [
              "ContentItemLinkCardTypeNone",
              "ContentItemLinkCardTypeSummary",
              "ContentItemLinkCardTypeSummaryLargeImage",
              "ContentItemLinkCardTypeThumbnail",
              "ContentItemLinkCardTypeUnfurl"
            ]
          },
          "title": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The title as this platform shows it, after truncation.",
            "x-order": 3
          },
          "description": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The description as this platform shows it, after truncation.",
            "x-order": 4
          },
          "image": {
            "nullable": true,
            "allOf": [
              {
                "type": "object",
                "additionalProperties": false,
                "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                "required": [
                  "url"
                ],
                "properties": {
                  "url": {
                    "type": "string",
                    "maxLength": 2097152,
                    "description": "The image location, an http or https URL or a `data:` URL.",
                    "x-order": 1
                  },
                  "width": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Probed width in pixels. `null` when the image could not be probed.",
                    "x-order": 2
                  },
                  "height": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Probed height in pixels. `null` when the image could not be probed.",
                    "x-order": 3
                  },
                  "contentType": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 255,
                    "description": "Probed media type, for example `image/png`.",
                    "x-order": 4
                  },
                  "bytes": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Size of the image in bytes.",
                    "x-order": 5
                  },
                  "alt": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "description": "Alternative text the page gives for the image.",
                    "x-order": 6
                  }
                }
              }
            ],
            "description": "The image this platform shows on the card. Absent or `null` when it shows none.",
            "x-order": 5
          },
          "domain": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "The domain this platform shows on the card.",
            "x-order": 6
          },
          "usedFallbacks": {
            "type": "array",
            "description": "The fallbacks applied to fill the card, for example `og:title from <title>`.",
            "items": {
              "type": "string",
              "maxLength": 512
            },
            "x-order": 7
          },
          "truncated": {
            "type": "boolean",
            "description": "Whether this platform cuts the title or the description.",
            "x-order": 8
          }
        }
      },
      "ContentItemLinkPreview": {
        "type": "object",
        "additionalProperties": false,
        "description": "The fetched and parsed metadata of one link that appears in a\ncontent item: a link in `message_text`, the `comment_on` or\n`amplify` target, or the link a Hacker News submission points at\n(`destination`). This is the unfurl result for that URL. It is an\nAPI shape computed per dialog session and never stored, so it has no\ntable and no endpoint in this contract.\n",
        "required": [
          "url"
        ],
        "properties": {
          "url": {
            "type": "string",
            "maxLength": 2048,
            "description": "The link that was unfurled, as it appears in the item.",
            "x-order": 1
          },
          "finalUrl": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The URL reached after redirects.",
            "x-order": 2
          },
          "title": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The link title, from the page metadata.",
            "x-order": 3
          },
          "description": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The link description, from the page metadata.",
            "x-order": 4
          },
          "domain": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "The domain shown on the card.",
            "x-order": 5
          },
          "siteName": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "The site name the page gives (`og:site_name`).",
            "x-order": 6
          },
          "cardType": {
            "nullable": true,
            "allOf": [
              {
                "type": "string",
                "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
                "enum": [
                  "none",
                  "summary",
                  "summary_large_image",
                  "thumbnail",
                  "unfurl"
                ],
                "x-enum-varnames": [
                  "ContentItemLinkCardTypeNone",
                  "ContentItemLinkCardTypeSummary",
                  "ContentItemLinkCardTypeSummaryLargeImage",
                  "ContentItemLinkCardTypeThumbnail",
                  "ContentItemLinkCardTypeUnfurl"
                ]
              }
            ],
            "description": "The layout of the link card. Absent or `null` when the page gives no card type.",
            "x-order": 7
          },
          "image": {
            "nullable": true,
            "allOf": [
              {
                "type": "object",
                "additionalProperties": false,
                "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                "required": [
                  "url"
                ],
                "properties": {
                  "url": {
                    "type": "string",
                    "maxLength": 2097152,
                    "description": "The image location, an http or https URL or a `data:` URL.",
                    "x-order": 1
                  },
                  "width": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Probed width in pixels. `null` when the image could not be probed.",
                    "x-order": 2
                  },
                  "height": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Probed height in pixels. `null` when the image could not be probed.",
                    "x-order": 3
                  },
                  "contentType": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 255,
                    "description": "Probed media type, for example `image/png`.",
                    "x-order": 4
                  },
                  "bytes": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "Size of the image in bytes.",
                    "x-order": 5
                  },
                  "alt": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "description": "Alternative text the page gives for the image.",
                    "x-order": 6
                  }
                }
              }
            ],
            "description": "The probed image of the link preview. Absent or `null` when the link has no image.",
            "x-order": 8
          },
          "usedFallbacks": {
            "type": "array",
            "description": "The fallbacks applied while parsing, for example `og:title from <title>`.",
            "items": {
              "type": "string",
              "maxLength": 512
            },
            "x-order": 9
          },
          "issues": {
            "type": "array",
            "description": "Problems found in the link preview.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One problem found in a link preview, such as a missing image or a\ntitle the page does not give.\n",
              "required": [
                "code",
                "severity"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "What is wrong with the link preview.",
                  "enum": [
                    "missing_image",
                    "http_image",
                    "image_too_small",
                    "wrong_ratio",
                    "missing_title",
                    "missing_description",
                    "fetch_failed"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPreviewIssueCodeMissingImage",
                    "ContentItemPreviewIssueCodeHttpImage",
                    "ContentItemPreviewIssueCodeImageTooSmall",
                    "ContentItemPreviewIssueCodeWrongRatio",
                    "ContentItemPreviewIssueCodeMissingTitle",
                    "ContentItemPreviewIssueCodeMissingDescription",
                    "ContentItemPreviewIssueCodeFetchFailed"
                  ],
                  "x-order": 1
                },
                "severity": {
                  "type": "string",
                  "description": "How much the issue changes what the platform shows.",
                  "enum": [
                    "error",
                    "warning",
                    "info"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPreviewIssueSeverityError",
                    "ContentItemPreviewIssueSeverityWarning",
                    "ContentItemPreviewIssueSeverityInfo"
                  ],
                  "x-order": 2
                },
                "message": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "A short human-readable statement of the issue.",
                  "x-order": 3
                },
                "platforms": {
                  "type": "array",
                  "description": "The platforms the issue affects. Empty or absent means every platform.",
                  "items": {
                    "type": "string",
                    "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                    "enum": [
                      "linkedin",
                      "x",
                      "twitter",
                      "reddit",
                      "hn",
                      "slack",
                      "bluesky",
                      "github",
                      "youtube",
                      "layer5",
                      "meshery"
                    ],
                    "x-enum-varnames": [
                      "ContentItemPlatformLinkedin",
                      "ContentItemPlatformX",
                      "ContentItemPlatformTwitter",
                      "ContentItemPlatformReddit",
                      "ContentItemPlatformHn",
                      "ContentItemPlatformSlack",
                      "ContentItemPlatformBluesky",
                      "ContentItemPlatformGithub",
                      "ContentItemPlatformYoutube",
                      "ContentItemPlatformLayer5",
                      "ContentItemPlatformMeshery"
                    ]
                  },
                  "x-order": 4
                },
                "fixSnippet": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 4096,
                  "description": "An optional markup snippet that fixes the issue, for example the missing meta tag.",
                  "x-order": 5
                }
              }
            },
            "x-order": 10
          },
          "cards": {
            "type": "array",
            "description": "The card as each platform resolves it, when the caller asks per platform.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "The link card as one platform resolves it from the fetched\nmetadata: the card type, and the title, description, image and\ndomain that platform will show after its own fallbacks and\ntruncation.\n",
              "required": [
                "platform",
                "cardType"
              ],
              "properties": {
                "platform": {
                  "type": "string",
                  "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                  "enum": [
                    "linkedin",
                    "x",
                    "twitter",
                    "reddit",
                    "hn",
                    "slack",
                    "bluesky",
                    "github",
                    "youtube",
                    "layer5",
                    "meshery"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPlatformLinkedin",
                    "ContentItemPlatformX",
                    "ContentItemPlatformTwitter",
                    "ContentItemPlatformReddit",
                    "ContentItemPlatformHn",
                    "ContentItemPlatformSlack",
                    "ContentItemPlatformBluesky",
                    "ContentItemPlatformGithub",
                    "ContentItemPlatformYoutube",
                    "ContentItemPlatformLayer5",
                    "ContentItemPlatformMeshery"
                  ],
                  "x-order": 1
                },
                "cardType": {
                  "x-order": 2,
                  "type": "string",
                  "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
                  "enum": [
                    "none",
                    "summary",
                    "summary_large_image",
                    "thumbnail",
                    "unfurl"
                  ],
                  "x-enum-varnames": [
                    "ContentItemLinkCardTypeNone",
                    "ContentItemLinkCardTypeSummary",
                    "ContentItemLinkCardTypeSummaryLargeImage",
                    "ContentItemLinkCardTypeThumbnail",
                    "ContentItemLinkCardTypeUnfurl"
                  ]
                },
                "title": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 40000,
                  "description": "The title as this platform shows it, after truncation.",
                  "x-order": 3
                },
                "description": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 40000,
                  "description": "The description as this platform shows it, after truncation.",
                  "x-order": 4
                },
                "image": {
                  "nullable": true,
                  "allOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                      "required": [
                        "url"
                      ],
                      "properties": {
                        "url": {
                          "type": "string",
                          "maxLength": 2097152,
                          "description": "The image location, an http or https URL or a `data:` URL.",
                          "x-order": 1
                        },
                        "width": {
                          "type": "integer",
                          "nullable": true,
                          "minimum": 0,
                          "description": "Probed width in pixels. `null` when the image could not be probed.",
                          "x-order": 2
                        },
                        "height": {
                          "type": "integer",
                          "nullable": true,
                          "minimum": 0,
                          "description": "Probed height in pixels. `null` when the image could not be probed.",
                          "x-order": 3
                        },
                        "contentType": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 255,
                          "description": "Probed media type, for example `image/png`.",
                          "x-order": 4
                        },
                        "bytes": {
                          "type": "integer",
                          "nullable": true,
                          "minimum": 0,
                          "description": "Size of the image in bytes.",
                          "x-order": 5
                        },
                        "alt": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Alternative text the page gives for the image.",
                          "x-order": 6
                        }
                      }
                    }
                  ],
                  "description": "The image this platform shows on the card. Absent or `null` when it shows none.",
                  "x-order": 5
                },
                "domain": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 255,
                  "description": "The domain this platform shows on the card.",
                  "x-order": 6
                },
                "usedFallbacks": {
                  "type": "array",
                  "description": "The fallbacks applied to fill the card, for example `og:title from <title>`.",
                  "items": {
                    "type": "string",
                    "maxLength": 512
                  },
                  "x-order": 7
                },
                "truncated": {
                  "type": "boolean",
                  "description": "Whether this platform cuts the title or the description.",
                  "x-order": 8
                }
              }
            },
            "x-order": 11
          }
        }
      },
      "ContentItemPreviewLinkCard": {
        "type": "object",
        "additionalProperties": false,
        "description": "Whether a destination shows a link card, and the fields that card\ncarries. A Mockup may draw a card only when `appears` is true. For\nexample, Bluesky shows the link as plain text until the engine\nattaches a link card.\n",
        "required": [
          "appears"
        ],
        "properties": {
          "appears": {
            "type": "boolean",
            "description": "Whether Blowhorn will attach or the platform will show a link card on this destination.",
            "x-order": 1
          },
          "url": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The link the card points at.",
            "x-order": 2
          },
          "card": {
            "nullable": true,
            "allOf": [
              {
                "type": "object",
                "additionalProperties": false,
                "description": "The link card as one platform resolves it from the fetched\nmetadata: the card type, and the title, description, image and\ndomain that platform will show after its own fallbacks and\ntruncation.\n",
                "required": [
                  "platform",
                  "cardType"
                ],
                "properties": {
                  "platform": {
                    "type": "string",
                    "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                    "enum": [
                      "linkedin",
                      "x",
                      "twitter",
                      "reddit",
                      "hn",
                      "slack",
                      "bluesky",
                      "github",
                      "youtube",
                      "layer5",
                      "meshery"
                    ],
                    "x-enum-varnames": [
                      "ContentItemPlatformLinkedin",
                      "ContentItemPlatformX",
                      "ContentItemPlatformTwitter",
                      "ContentItemPlatformReddit",
                      "ContentItemPlatformHn",
                      "ContentItemPlatformSlack",
                      "ContentItemPlatformBluesky",
                      "ContentItemPlatformGithub",
                      "ContentItemPlatformYoutube",
                      "ContentItemPlatformLayer5",
                      "ContentItemPlatformMeshery"
                    ],
                    "x-order": 1
                  },
                  "cardType": {
                    "x-order": 2,
                    "type": "string",
                    "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
                    "enum": [
                      "none",
                      "summary",
                      "summary_large_image",
                      "thumbnail",
                      "unfurl"
                    ],
                    "x-enum-varnames": [
                      "ContentItemLinkCardTypeNone",
                      "ContentItemLinkCardTypeSummary",
                      "ContentItemLinkCardTypeSummaryLargeImage",
                      "ContentItemLinkCardTypeThumbnail",
                      "ContentItemLinkCardTypeUnfurl"
                    ]
                  },
                  "title": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 40000,
                    "description": "The title as this platform shows it, after truncation.",
                    "x-order": 3
                  },
                  "description": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 40000,
                    "description": "The description as this platform shows it, after truncation.",
                    "x-order": 4
                  },
                  "image": {
                    "nullable": true,
                    "allOf": [
                      {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                        "required": [
                          "url"
                        ],
                        "properties": {
                          "url": {
                            "type": "string",
                            "maxLength": 2097152,
                            "description": "The image location, an http or https URL or a `data:` URL.",
                            "x-order": 1
                          },
                          "width": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Probed width in pixels. `null` when the image could not be probed.",
                            "x-order": 2
                          },
                          "height": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Probed height in pixels. `null` when the image could not be probed.",
                            "x-order": 3
                          },
                          "contentType": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 255,
                            "description": "Probed media type, for example `image/png`.",
                            "x-order": 4
                          },
                          "bytes": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Size of the image in bytes.",
                            "x-order": 5
                          },
                          "alt": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 2048,
                            "description": "Alternative text the page gives for the image.",
                            "x-order": 6
                          }
                        }
                      }
                    ],
                    "description": "The image this platform shows on the card. Absent or `null` when it shows none.",
                    "x-order": 5
                  },
                  "domain": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 255,
                    "description": "The domain this platform shows on the card.",
                    "x-order": 6
                  },
                  "usedFallbacks": {
                    "type": "array",
                    "description": "The fallbacks applied to fill the card, for example `og:title from <title>`.",
                    "items": {
                      "type": "string",
                      "maxLength": 512
                    },
                    "x-order": 7
                  },
                  "truncated": {
                    "type": "boolean",
                    "description": "Whether this platform cuts the title or the description.",
                    "x-order": 8
                  }
                }
              }
            ],
            "description": "The card fields as this destination shows them. Absent or `null` when `appears` is false.",
            "x-order": 3
          }
        }
      },
      "ContentItemPreviewTarget": {
        "type": "object",
        "additionalProperties": false,
        "description": "The target post of a reply or engagement destination, as the\nRendition names it. When the target's content cannot be read, only\n`url` and a label parsed from it are set.\n",
        "required": [
          "url"
        ],
        "properties": {
          "url": {
            "type": "string",
            "maxLength": 2048,
            "description": "The target link, the item's `comment_on` or `amplify`.",
            "x-order": 1
          },
          "label": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "A label naming the target from its URL, for example the handle or the subreddit and post slug.",
            "x-order": 2
          },
          "author": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "The target author's display name, when read.",
            "x-order": 3
          },
          "text": {
            "type": "string",
            "nullable": true,
            "maxLength": 40000,
            "description": "The target post's text, when read.",
            "x-order": 4
          }
        }
      },
      "ContentItemPreview": {
        "type": "object",
        "additionalProperties": false,
        "description": "The Rendition of a content item for one destination (one platform,\none surface and one desk): what Blowhorn will actually put there.\nIt holds the text segments after the posting module's own split,\nthe title, the fold point, the media, and whether a link card\nappears and which fields it carries. The engine computes it from\nits own posting rules; a Mockup may only draw what the Rendition\nholds. It is derived from `ContentItemData`, computed per dialog\nsession and never stored, so it has no table and no endpoint in\nthis contract.\n",
        "required": [
          "platform",
          "surface",
          "segments",
          "media",
          "linkCard"
        ],
        "properties": {
          "platform": {
            "type": "string",
            "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
            "enum": [
              "linkedin",
              "x",
              "twitter",
              "reddit",
              "hn",
              "slack",
              "bluesky",
              "github",
              "youtube",
              "layer5",
              "meshery"
            ],
            "x-enum-varnames": [
              "ContentItemPlatformLinkedin",
              "ContentItemPlatformX",
              "ContentItemPlatformTwitter",
              "ContentItemPlatformReddit",
              "ContentItemPlatformHn",
              "ContentItemPlatformSlack",
              "ContentItemPlatformBluesky",
              "ContentItemPlatformGithub",
              "ContentItemPlatformYoutube",
              "ContentItemPlatformLayer5",
              "ContentItemPlatformMeshery"
            ],
            "x-order": 1
          },
          "surface": {
            "x-order": 2,
            "type": "string",
            "description": "The surface of one destination: `post` for a new post, `reply` for a\ncomment on a target (`comment_on`), or `engagement` for a promotional\naction on a target (`amplify`).\n",
            "enum": [
              "post",
              "reply",
              "engagement"
            ],
            "x-enum-varnames": [
              "ContentItemPreviewSurfacePost",
              "ContentItemPreviewSurfaceReply",
              "ContentItemPreviewSurfaceEngagement"
            ]
          },
          "profile": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "The desk this destination posts from, the item's `profile`.",
            "x-order": 3
          },
          "destination": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "Where the post goes on that platform, the item's `destination`.",
            "x-order": 4
          },
          "segments": {
            "type": "array",
            "description": "The text segments after the posting module's own split, in posting order.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One text segment of a Rendition, after the posting module's own\nsplit. A post that the platform splits into a thread has one segment\nper thread post, in posting order.\n",
              "required": [
                "index",
                "text"
              ],
              "properties": {
                "index": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Zero-based position of this segment in posting order.",
                  "x-order": 1
                },
                "text": {
                  "type": "string",
                  "maxLength": 40000,
                  "description": "The text Blowhorn will put in this segment, exactly as the posting module splits it.",
                  "x-order": 2
                }
              }
            },
            "x-order": 5
          },
          "title": {
            "type": "string",
            "nullable": true,
            "maxLength": 300,
            "description": "The title as it will be posted, after the posting module's title split. Used where the platform takes a title.",
            "x-order": 6
          },
          "foldOffset": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Offset in the first segment where the platform folds the text (for\nexample behind \"see more\"), counted in Unicode code points (scalar\nvalues, as Rust `chars`), so it falls on a code point boundary. A\nJavaScript consumer counts with `Array.from(text)`, not with the\nUTF-16 code units of `slice` or `length`. `null` when this text is\nnot folded.\n",
            "x-order": 7
          },
          "textLimit": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The text limit the posting module applies to this destination,\ncounted in Unicode code points (scalar values, as Rust `chars`). A\nJavaScript consumer counts with `Array.from(text).length`, not with\nthe UTF-16 code units of `length`.\n",
            "x-order": 8
          },
          "media": {
            "x-order": 9,
            "type": "object",
            "additionalProperties": false,
            "description": "The media a Rendition carries for its destination, taken from the\nitem's `mediaAssetIds`, `image_url`, `video_url` or `gdrive_link`.\n`items` lists every file in posting order; `kind` and `url` describe\nthe first one.\n",
            "required": [
              "kind"
            ],
            "properties": {
              "kind": {
                "type": "string",
                "description": "Which media the destination attaches. `none` when it attaches none.\n`unknown` when media is present but its type was not determined\noffline (for example an uploaded asset id or a Google Drive link\nwith no type hint).\n",
                "enum": [
                  "none",
                  "image",
                  "video",
                  "unknown"
                ],
                "x-enum-varnames": [
                  "ContentItemPreviewMediaKindNone",
                  "ContentItemPreviewMediaKindImage",
                  "ContentItemPreviewMediaKindVideo",
                  "ContentItemPreviewMediaKindUnknown"
                ],
                "x-order": 1
              },
              "url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "The media link the posting module will attach. Absent or `null` when `kind` is `none` or the first file is a media asset.",
                "x-order": 2
              },
              "items": {
                "type": "array",
                "maxItems": 20,
                "description": "The files the destination attaches, in posting order. Absent or empty when `kind` is `none`.",
                "items": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "One file a Rendition attaches. A file from `mediaAssetIds` is named\nby `assetId`; a file from `image_url`, `video_url` or `gdrive_link`\nis given by `url`.\n",
                  "required": [
                    "kind"
                  ],
                  "properties": {
                    "kind": {
                      "type": "string",
                      "description": "Whether this file is an image or a video. `unknown` when media is\npresent but its type was not determined offline (for example an\nuploaded asset id or a Google Drive link with no type hint).\n",
                      "enum": [
                        "image",
                        "video",
                        "unknown"
                      ],
                      "x-enum-varnames": [
                        "ContentItemPreviewMediaItemKindImage",
                        "ContentItemPreviewMediaItemKindVideo",
                        "ContentItemPreviewMediaItemKindUnknown"
                      ],
                      "x-order": 1
                    },
                    "assetId": {
                      "nullable": true,
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the media asset, when the file comes from `mediaAssetIds`.",
                      "x-order": 2
                    },
                    "url": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "description": "The media link the posting module will attach, when the file comes from `image_url`, `video_url` or `gdrive_link`.",
                      "x-order": 3
                    }
                  }
                },
                "x-order": 3
              }
            }
          },
          "linkCard": {
            "x-order": 10,
            "type": "object",
            "additionalProperties": false,
            "description": "Whether a destination shows a link card, and the fields that card\ncarries. A Mockup may draw a card only when `appears` is true. For\nexample, Bluesky shows the link as plain text until the engine\nattaches a link card.\n",
            "required": [
              "appears"
            ],
            "properties": {
              "appears": {
                "type": "boolean",
                "description": "Whether Blowhorn will attach or the platform will show a link card on this destination.",
                "x-order": 1
              },
              "url": {
                "type": "string",
                "nullable": true,
                "maxLength": 2048,
                "description": "The link the card points at.",
                "x-order": 2
              },
              "card": {
                "nullable": true,
                "allOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "The link card as one platform resolves it from the fetched\nmetadata: the card type, and the title, description, image and\ndomain that platform will show after its own fallbacks and\ntruncation.\n",
                    "required": [
                      "platform",
                      "cardType"
                    ],
                    "properties": {
                      "platform": {
                        "type": "string",
                        "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                        "enum": [
                          "linkedin",
                          "x",
                          "twitter",
                          "reddit",
                          "hn",
                          "slack",
                          "bluesky",
                          "github",
                          "youtube",
                          "layer5",
                          "meshery"
                        ],
                        "x-enum-varnames": [
                          "ContentItemPlatformLinkedin",
                          "ContentItemPlatformX",
                          "ContentItemPlatformTwitter",
                          "ContentItemPlatformReddit",
                          "ContentItemPlatformHn",
                          "ContentItemPlatformSlack",
                          "ContentItemPlatformBluesky",
                          "ContentItemPlatformGithub",
                          "ContentItemPlatformYoutube",
                          "ContentItemPlatformLayer5",
                          "ContentItemPlatformMeshery"
                        ],
                        "x-order": 1
                      },
                      "cardType": {
                        "x-order": 2,
                        "type": "string",
                        "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
                        "enum": [
                          "none",
                          "summary",
                          "summary_large_image",
                          "thumbnail",
                          "unfurl"
                        ],
                        "x-enum-varnames": [
                          "ContentItemLinkCardTypeNone",
                          "ContentItemLinkCardTypeSummary",
                          "ContentItemLinkCardTypeSummaryLargeImage",
                          "ContentItemLinkCardTypeThumbnail",
                          "ContentItemLinkCardTypeUnfurl"
                        ]
                      },
                      "title": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The title as this platform shows it, after truncation.",
                        "x-order": 3
                      },
                      "description": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 40000,
                        "description": "The description as this platform shows it, after truncation.",
                        "x-order": 4
                      },
                      "image": {
                        "nullable": true,
                        "allOf": [
                          {
                            "type": "object",
                            "additionalProperties": false,
                            "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                            "required": [
                              "url"
                            ],
                            "properties": {
                              "url": {
                                "type": "string",
                                "maxLength": 2097152,
                                "description": "The image location, an http or https URL or a `data:` URL.",
                                "x-order": 1
                              },
                              "width": {
                                "type": "integer",
                                "nullable": true,
                                "minimum": 0,
                                "description": "Probed width in pixels. `null` when the image could not be probed.",
                                "x-order": 2
                              },
                              "height": {
                                "type": "integer",
                                "nullable": true,
                                "minimum": 0,
                                "description": "Probed height in pixels. `null` when the image could not be probed.",
                                "x-order": 3
                              },
                              "contentType": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 255,
                                "description": "Probed media type, for example `image/png`.",
                                "x-order": 4
                              },
                              "bytes": {
                                "type": "integer",
                                "nullable": true,
                                "minimum": 0,
                                "description": "Size of the image in bytes.",
                                "x-order": 5
                              },
                              "alt": {
                                "type": "string",
                                "nullable": true,
                                "maxLength": 2048,
                                "description": "Alternative text the page gives for the image.",
                                "x-order": 6
                              }
                            }
                          }
                        ],
                        "description": "The image this platform shows on the card. Absent or `null` when it shows none.",
                        "x-order": 5
                      },
                      "domain": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 255,
                        "description": "The domain this platform shows on the card.",
                        "x-order": 6
                      },
                      "usedFallbacks": {
                        "type": "array",
                        "description": "The fallbacks applied to fill the card, for example `og:title from <title>`.",
                        "items": {
                          "type": "string",
                          "maxLength": 512
                        },
                        "x-order": 7
                      },
                      "truncated": {
                        "type": "boolean",
                        "description": "Whether this platform cuts the title or the description.",
                        "x-order": 8
                      }
                    }
                  }
                ],
                "description": "The card fields as this destination shows them. Absent or `null` when `appears` is false.",
                "x-order": 3
              }
            }
          },
          "target": {
            "nullable": true,
            "allOf": [
              {
                "type": "object",
                "additionalProperties": false,
                "description": "The target post of a reply or engagement destination, as the\nRendition names it. When the target's content cannot be read, only\n`url` and a label parsed from it are set.\n",
                "required": [
                  "url"
                ],
                "properties": {
                  "url": {
                    "type": "string",
                    "maxLength": 2048,
                    "description": "The target link, the item's `comment_on` or `amplify`.",
                    "x-order": 1
                  },
                  "label": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "description": "A label naming the target from its URL, for example the handle or the subreddit and post slug.",
                    "x-order": 2
                  },
                  "author": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 512,
                    "description": "The target author's display name, when read.",
                    "x-order": 3
                  },
                  "text": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 40000,
                    "description": "The target post's text, when read.",
                    "x-order": 4
                  }
                }
              }
            ],
            "description": "The target of a reply or engagement destination. Absent on a post.",
            "x-order": 11
          },
          "engagementAction": {
            "type": "string",
            "nullable": true,
            "maxLength": 255,
            "description": "The promotional action Blowhorn will press on an engagement destination. `null` on a post or reply.",
            "x-order": 12
          }
        }
      },
      "ContentItemPreviewResponse": {
        "type": "object",
        "additionalProperties": false,
        "description": "The response of the engine's preview command: one Rendition\n(`ContentItemPreview`) per destination of the unsaved content item.\n",
        "required": [
          "renditions"
        ],
        "properties": {
          "renditions": {
            "type": "array",
            "description": "One Rendition per destination, in the order the destinations were given.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "The Rendition of a content item for one destination (one platform,\none surface and one desk): what Blowhorn will actually put there.\nIt holds the text segments after the posting module's own split,\nthe title, the fold point, the media, and whether a link card\nappears and which fields it carries. The engine computes it from\nits own posting rules; a Mockup may only draw what the Rendition\nholds. It is derived from `ContentItemData`, computed per dialog\nsession and never stored, so it has no table and no endpoint in\nthis contract.\n",
              "required": [
                "platform",
                "surface",
                "segments",
                "media",
                "linkCard"
              ],
              "properties": {
                "platform": {
                  "type": "string",
                  "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                  "enum": [
                    "linkedin",
                    "x",
                    "twitter",
                    "reddit",
                    "hn",
                    "slack",
                    "bluesky",
                    "github",
                    "youtube",
                    "layer5",
                    "meshery"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPlatformLinkedin",
                    "ContentItemPlatformX",
                    "ContentItemPlatformTwitter",
                    "ContentItemPlatformReddit",
                    "ContentItemPlatformHn",
                    "ContentItemPlatformSlack",
                    "ContentItemPlatformBluesky",
                    "ContentItemPlatformGithub",
                    "ContentItemPlatformYoutube",
                    "ContentItemPlatformLayer5",
                    "ContentItemPlatformMeshery"
                  ],
                  "x-order": 1
                },
                "surface": {
                  "x-order": 2,
                  "type": "string",
                  "description": "The surface of one destination: `post` for a new post, `reply` for a\ncomment on a target (`comment_on`), or `engagement` for a promotional\naction on a target (`amplify`).\n",
                  "enum": [
                    "post",
                    "reply",
                    "engagement"
                  ],
                  "x-enum-varnames": [
                    "ContentItemPreviewSurfacePost",
                    "ContentItemPreviewSurfaceReply",
                    "ContentItemPreviewSurfaceEngagement"
                  ]
                },
                "profile": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 255,
                  "description": "The desk this destination posts from, the item's `profile`.",
                  "x-order": 3
                },
                "destination": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 2048,
                  "description": "Where the post goes on that platform, the item's `destination`.",
                  "x-order": 4
                },
                "segments": {
                  "type": "array",
                  "description": "The text segments after the posting module's own split, in posting order.",
                  "items": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One text segment of a Rendition, after the posting module's own\nsplit. A post that the platform splits into a thread has one segment\nper thread post, in posting order.\n",
                    "required": [
                      "index",
                      "text"
                    ],
                    "properties": {
                      "index": {
                        "type": "integer",
                        "minimum": 0,
                        "description": "Zero-based position of this segment in posting order.",
                        "x-order": 1
                      },
                      "text": {
                        "type": "string",
                        "maxLength": 40000,
                        "description": "The text Blowhorn will put in this segment, exactly as the posting module splits it.",
                        "x-order": 2
                      }
                    }
                  },
                  "x-order": 5
                },
                "title": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 300,
                  "description": "The title as it will be posted, after the posting module's title split. Used where the platform takes a title.",
                  "x-order": 6
                },
                "foldOffset": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Offset in the first segment where the platform folds the text (for\nexample behind \"see more\"), counted in Unicode code points (scalar\nvalues, as Rust `chars`), so it falls on a code point boundary. A\nJavaScript consumer counts with `Array.from(text)`, not with the\nUTF-16 code units of `slice` or `length`. `null` when this text is\nnot folded.\n",
                  "x-order": 7
                },
                "textLimit": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The text limit the posting module applies to this destination,\ncounted in Unicode code points (scalar values, as Rust `chars`). A\nJavaScript consumer counts with `Array.from(text).length`, not with\nthe UTF-16 code units of `length`.\n",
                  "x-order": 8
                },
                "media": {
                  "x-order": 9,
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The media a Rendition carries for its destination, taken from the\nitem's `mediaAssetIds`, `image_url`, `video_url` or `gdrive_link`.\n`items` lists every file in posting order; `kind` and `url` describe\nthe first one.\n",
                  "required": [
                    "kind"
                  ],
                  "properties": {
                    "kind": {
                      "type": "string",
                      "description": "Which media the destination attaches. `none` when it attaches none.\n`unknown` when media is present but its type was not determined\noffline (for example an uploaded asset id or a Google Drive link\nwith no type hint).\n",
                      "enum": [
                        "none",
                        "image",
                        "video",
                        "unknown"
                      ],
                      "x-enum-varnames": [
                        "ContentItemPreviewMediaKindNone",
                        "ContentItemPreviewMediaKindImage",
                        "ContentItemPreviewMediaKindVideo",
                        "ContentItemPreviewMediaKindUnknown"
                      ],
                      "x-order": 1
                    },
                    "url": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "description": "The media link the posting module will attach. Absent or `null` when `kind` is `none` or the first file is a media asset.",
                      "x-order": 2
                    },
                    "items": {
                      "type": "array",
                      "maxItems": 20,
                      "description": "The files the destination attaches, in posting order. Absent or empty when `kind` is `none`.",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One file a Rendition attaches. A file from `mediaAssetIds` is named\nby `assetId`; a file from `image_url`, `video_url` or `gdrive_link`\nis given by `url`.\n",
                        "required": [
                          "kind"
                        ],
                        "properties": {
                          "kind": {
                            "type": "string",
                            "description": "Whether this file is an image or a video. `unknown` when media is\npresent but its type was not determined offline (for example an\nuploaded asset id or a Google Drive link with no type hint).\n",
                            "enum": [
                              "image",
                              "video",
                              "unknown"
                            ],
                            "x-enum-varnames": [
                              "ContentItemPreviewMediaItemKindImage",
                              "ContentItemPreviewMediaItemKindVideo",
                              "ContentItemPreviewMediaItemKindUnknown"
                            ],
                            "x-order": 1
                          },
                          "assetId": {
                            "nullable": true,
                            "allOf": [
                              {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              }
                            ],
                            "description": "ID of the media asset, when the file comes from `mediaAssetIds`.",
                            "x-order": 2
                          },
                          "url": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 2048,
                            "description": "The media link the posting module will attach, when the file comes from `image_url`, `video_url` or `gdrive_link`.",
                            "x-order": 3
                          }
                        }
                      },
                      "x-order": 3
                    }
                  }
                },
                "linkCard": {
                  "x-order": 10,
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Whether a destination shows a link card, and the fields that card\ncarries. A Mockup may draw a card only when `appears` is true. For\nexample, Bluesky shows the link as plain text until the engine\nattaches a link card.\n",
                  "required": [
                    "appears"
                  ],
                  "properties": {
                    "appears": {
                      "type": "boolean",
                      "description": "Whether Blowhorn will attach or the platform will show a link card on this destination.",
                      "x-order": 1
                    },
                    "url": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 2048,
                      "description": "The link the card points at.",
                      "x-order": 2
                    },
                    "card": {
                      "nullable": true,
                      "allOf": [
                        {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The link card as one platform resolves it from the fetched\nmetadata: the card type, and the title, description, image and\ndomain that platform will show after its own fallbacks and\ntruncation.\n",
                          "required": [
                            "platform",
                            "cardType"
                          ],
                          "properties": {
                            "platform": {
                              "type": "string",
                              "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                              "enum": [
                                "linkedin",
                                "x",
                                "twitter",
                                "reddit",
                                "hn",
                                "slack",
                                "bluesky",
                                "github",
                                "youtube",
                                "layer5",
                                "meshery"
                              ],
                              "x-enum-varnames": [
                                "ContentItemPlatformLinkedin",
                                "ContentItemPlatformX",
                                "ContentItemPlatformTwitter",
                                "ContentItemPlatformReddit",
                                "ContentItemPlatformHn",
                                "ContentItemPlatformSlack",
                                "ContentItemPlatformBluesky",
                                "ContentItemPlatformGithub",
                                "ContentItemPlatformYoutube",
                                "ContentItemPlatformLayer5",
                                "ContentItemPlatformMeshery"
                              ],
                              "x-order": 1
                            },
                            "cardType": {
                              "x-order": 2,
                              "type": "string",
                              "description": "The layout of a link card: `summary` (small thumbnail),\n`summary_large_image` (large image above or beside the text),\n`thumbnail` (a link post's small thumbnail, as on Reddit),\n`unfurl` (an unfurled attachment, as in Slack), or `none` when no\ncard is drawn.\n",
                              "enum": [
                                "none",
                                "summary",
                                "summary_large_image",
                                "thumbnail",
                                "unfurl"
                              ],
                              "x-enum-varnames": [
                                "ContentItemLinkCardTypeNone",
                                "ContentItemLinkCardTypeSummary",
                                "ContentItemLinkCardTypeSummaryLargeImage",
                                "ContentItemLinkCardTypeThumbnail",
                                "ContentItemLinkCardTypeUnfurl"
                              ]
                            },
                            "title": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 40000,
                              "description": "The title as this platform shows it, after truncation.",
                              "x-order": 3
                            },
                            "description": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 40000,
                              "description": "The description as this platform shows it, after truncation.",
                              "x-order": 4
                            },
                            "image": {
                              "nullable": true,
                              "allOf": [
                                {
                                  "type": "object",
                                  "additionalProperties": false,
                                  "description": "The image of a link preview. Width, height, type and byte size are\nthe probed values of the image itself, not the sizes the page\ndeclares. An image is carried inline as a `data:` URL when the\nconsumer must not widen its content security policy.\n",
                                  "required": [
                                    "url"
                                  ],
                                  "properties": {
                                    "url": {
                                      "type": "string",
                                      "maxLength": 2097152,
                                      "description": "The image location, an http or https URL or a `data:` URL.",
                                      "x-order": 1
                                    },
                                    "width": {
                                      "type": "integer",
                                      "nullable": true,
                                      "minimum": 0,
                                      "description": "Probed width in pixels. `null` when the image could not be probed.",
                                      "x-order": 2
                                    },
                                    "height": {
                                      "type": "integer",
                                      "nullable": true,
                                      "minimum": 0,
                                      "description": "Probed height in pixels. `null` when the image could not be probed.",
                                      "x-order": 3
                                    },
                                    "contentType": {
                                      "type": "string",
                                      "nullable": true,
                                      "maxLength": 255,
                                      "description": "Probed media type, for example `image/png`.",
                                      "x-order": 4
                                    },
                                    "bytes": {
                                      "type": "integer",
                                      "nullable": true,
                                      "minimum": 0,
                                      "description": "Size of the image in bytes.",
                                      "x-order": 5
                                    },
                                    "alt": {
                                      "type": "string",
                                      "nullable": true,
                                      "maxLength": 2048,
                                      "description": "Alternative text the page gives for the image.",
                                      "x-order": 6
                                    }
                                  }
                                }
                              ],
                              "description": "The image this platform shows on the card. Absent or `null` when it shows none.",
                              "x-order": 5
                            },
                            "domain": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 255,
                              "description": "The domain this platform shows on the card.",
                              "x-order": 6
                            },
                            "usedFallbacks": {
                              "type": "array",
                              "description": "The fallbacks applied to fill the card, for example `og:title from <title>`.",
                              "items": {
                                "type": "string",
                                "maxLength": 512
                              },
                              "x-order": 7
                            },
                            "truncated": {
                              "type": "boolean",
                              "description": "Whether this platform cuts the title or the description.",
                              "x-order": 8
                            }
                          }
                        }
                      ],
                      "description": "The card fields as this destination shows them. Absent or `null` when `appears` is false.",
                      "x-order": 3
                    }
                  }
                },
                "target": {
                  "nullable": true,
                  "allOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "The target post of a reply or engagement destination, as the\nRendition names it. When the target's content cannot be read, only\n`url` and a label parsed from it are set.\n",
                      "required": [
                        "url"
                      ],
                      "properties": {
                        "url": {
                          "type": "string",
                          "maxLength": 2048,
                          "description": "The target link, the item's `comment_on` or `amplify`.",
                          "x-order": 1
                        },
                        "label": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "A label naming the target from its URL, for example the handle or the subreddit and post slug.",
                          "x-order": 2
                        },
                        "author": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 512,
                          "description": "The target author's display name, when read.",
                          "x-order": 3
                        },
                        "text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The target post's text, when read.",
                          "x-order": 4
                        }
                      }
                    }
                  ],
                  "description": "The target of a reply or engagement destination. Absent on a post.",
                  "x-order": 11
                },
                "engagementAction": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 255,
                  "description": "The promotional action Blowhorn will press on an engagement destination. `null` on a post or reply.",
                  "x-order": 12
                }
              }
            },
            "x-order": 1
          }
        }
      }
    }
  }
};

export default ContentItemSchema;
