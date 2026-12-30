/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ActivitySchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Activity",
    "description": "Posts, videos, submissions, comments and releases, and their latest figures. The read\nacts only in the organization of the session (X-Current-Orgid, then the\nselected organization). See docs/analytics-history-contract.md.\n",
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
      "name": "analytics",
      "description": "The organization's analytics history."
    }
  ],
  "paths": {
    "/api/analytics/activities": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List activities",
        "operationId": "listActivities",
        "x-mcp": {
          "expose": true,
          "title": "List ranked posts and activities",
          "scope": "analytics:read",
          "description": "Read-only. Returns the organization's posts, videos, submissions, comments and releases with their latest figures, newest first by `publishedAt`, or highest first by one figure when `rankBy` names it (which requires `since`). Filter by `subjectId`, `platform`, `kind`, `contentItemId`, `platformRef` (which matches an activity's `platformRefAliases` too), `since` and `until`. The plan's window applies: no activity published before `historyWindow.earliestShown` is returned, and `historyWindow` says how much more is kept. Send `nextCursor` back as `cursor`, with the same filters, until it is null; a ranked list can shift between pages."
        },
        "description": "Returns activities published in a range, newest first by (`publishedAt`,\n`id`), rows with no `publishedAt` last. With `rankBy`, ordered instead by\nthat figure of `latestValues`, highest first, activities without it last,\nthen by `id`; `rankBy` requires `since`, which bounds the rows ranked.\nRanking is an order, never a filter. Paging is by cursor\n(docs/http-api-design.md, cursor paging). A ranked read is not a snapshot:\nits order follows figures that readings change, so a row whose figure\nchanges between two pages can be skipped or read twice. A client that\nneeds a stable list reads the unranked order or takes the top rows from one\npage. Authorization: View Ledger Entries (Workflow Management / Ledgers) in\nthe session organization.\nThe plan windows this read (docs/analytics-history-contract.md, \"The plan\nwindow\"): it answers no row dated before `historyWindow.earliestShown`,\nwhatever `since` asked for, and `historyWindow` says what happened. An\nactivity with no `publishedAt` is held to the UTC day its row was first\nstored (`createdAt`).\n",
        "parameters": [
          {
            "name": "subjectId",
            "in": "query",
            "required": false,
            "description": "Only rows of these subjects (repeatable).",
            "schema": {
              "type": "array",
              "maxItems": 200,
              "items": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only rows of subjects on this platform.",
            "schema": {
              "x-go-type": "platformv1beta3.Platform",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/platform",
                "name": "platformv1beta3"
              },
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Platform Schema",
              "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first.\n",
              "type": "string",
              "enum": [
                "linkedin",
                "x",
                "reddit",
                "hn",
                "slack",
                "bluesky",
                "github",
                "blog",
                "youtube",
                "tiktok",
                "instagram",
                "facebook",
                "whatsapp",
                "layer5",
                "meshery"
              ],
              "x-ts-const": "Platforms",
              "x-enum-varnames": [
                "PlatformLinkedin",
                "PlatformX",
                "PlatformReddit",
                "PlatformHn",
                "PlatformSlack",
                "PlatformBluesky",
                "PlatformGithub",
                "PlatformBlog",
                "PlatformYoutube",
                "PlatformTiktok",
                "PlatformInstagram",
                "PlatformFacebook",
                "PlatformWhatsapp",
                "PlatformLayer5",
                "PlatformMeshery"
              ]
            }
          },
          {
            "name": "kind",
            "in": "query",
            "required": false,
            "description": "Only activities of this kind.",
            "schema": {
              "type": "string",
              "enum": [
                "post",
                "video",
                "submission",
                "comment",
                "release"
              ]
            }
          },
          {
            "name": "contentItemId",
            "in": "query",
            "required": false,
            "description": "Only activities this content item posted.",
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
            "name": "platformRef",
            "in": "query",
            "required": false,
            "description": "Only the activity with this identifier on its platform: the one whose `platformRef` or one of whose `platformRefAliases` it is.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 512
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only rows published on or after this day (inclusive); a day is a UTC calendar day.",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only rows published on or before this day (inclusive); a day is a UTC calendar day.",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "rankBy",
            "in": "query",
            "required": false,
            "description": "Order by this figure of `latestValues` (a catalog key) instead of by `publishedAt`. Requires `since`. A ranked read is not a snapshot: a row whose figure changes between two pages can be skipped or read twice.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z][A-Za-z0-9]*$"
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
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives a 404, as for an unknown resource; on `getWorkspaces` and `getWorkspaceById` that 404 carries the `OrganizationNotFoundError` JSON body. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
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
            "description": "A page of activities",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of activities.",
                  "additionalProperties": false,
                  "required": [
                    "activities",
                    "nextCursor",
                    "historyWindow"
                  ],
                  "properties": {
                    "activities": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "Activity",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Activity Schema",
                        "description": "A post, video, submission, comment or release of a subject, with its latest figures. Stored in\n`activities`, keyed by (`organizationId`, `id`) and unique on (`organizationId`, `subjectId`,\n`platformRef`). `latestValues` and `latestReadingDate` are maintained by the server from the\nactivity's readings, so ranking posts never reads `activity_readings`.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "subjectId",
                          "platformRef",
                          "kind",
                          "latestValues",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
                            },
                            "x-order": 1
                          },
                          "organizationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 2
                          },
                          "subjectId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "SubjectID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_id"
                            },
                            "x-order": 3
                          },
                          "platformRef": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 512,
                            "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform_ref"
                            },
                            "x-order": 4
                          },
                          "platformRefAliases": {
                            "type": "array",
                            "maxItems": 8,
                            "uniqueItems": true,
                            "description": "Other identifiers of the same post on its platform, each in the form of `platformRef`, so a post one platform names two ways is one row found by either. The first address stored stays `platformRef`; a LinkedIn post first written with its `urn:li:share:<id>` address keeps it and holds a `urn:li:activity:<id>` address that arrives later here. Never repeats `platformRef`. Empty when the post has no other address. Holds at most 8: a write or a join that would leave a row with more answers 400 and writes nothing.",
                            "items": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 512
                            },
                            "x-go-type": "core.StringSlice",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform_ref_aliases"
                            },
                            "x-order": 5
                          },
                          "kind": {
                            "type": "string",
                            "enum": [
                              "post",
                              "video",
                              "submission",
                              "comment",
                              "release"
                            ],
                            "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 6
                          },
                          "publishedAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the activity was published; null when the source does not say.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "published_at"
                            },
                            "x-order": 7
                          },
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
                              "db": "content_item_id",
                              "json": "contentItemId,omitempty"
                            },
                            "x-order": 8
                          },
                          "title": {
                            "type": "string",
                            "maxLength": 3000,
                            "description": "The post's title or opening text, for display; omitted when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title",
                              "json": "title,omitempty"
                            },
                            "x-order": 9
                          },
                          "titleSource": {
                            "x-go-type": "metric_definitionv1beta3.MetricSource",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How the `title` was obtained, so a storage limit on post text covers a title read from an API and leaves one read from an export. Set with the title by the write that sets it; omitted when there is no title or its source was never recorded.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title_source",
                              "json": "titleSource,omitempty"
                            },
                            "x-order": 22,
                            "type": "string",
                            "enum": [
                              "export",
                              "api",
                              "page"
                            ],
                            "x-enum-varnames": [
                              "MetricSourceExport",
                              "MetricSourceApi",
                              "MetricSourcePage"
                            ]
                          },
                          "titleReadAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the `title` was read from its source, the instant a `postText` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title_read_at",
                              "json": "titleReadAt,omitempty"
                            },
                            "x-order": 23
                          },
                          "link": {
                            "type": "string",
                            "maxLength": 2048,
                            "description": "Address of the post, for display; omitted when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "link",
                              "json": "link,omitempty"
                            },
                            "x-order": 10
                          },
                          "postType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The post's type as the platform or export gives it (for example `Organic`); null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "post_type"
                            },
                            "x-order": 11
                          },
                          "postedBy": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "Who posted the activity, as the platform or export names them; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "posted_by"
                            },
                            "x-order": 12
                          },
                          "audience": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The audience the activity was shown to, as named by the platform or export; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "audience"
                            },
                            "x-order": 13
                          },
                          "contentType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The content type of the activity as named by the platform or export; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_type"
                            },
                            "x-order": 14
                          },
                          "contentRow": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The content row the activity matched; null until a match is recorded, then the last matched row is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_row"
                            },
                            "x-order": 15
                          },
                          "contentProfile": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The profile whose promotion link matched, for an activity shared by several profiles; null until one is recorded, then the last one recorded is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_profile"
                            },
                            "x-order": 16
                          },
                          "sourceFile": {
                            "type": "string",
                            "maxLength": 1024,
                            "description": "The export file the activity was read from; empty when it did not come from a file export.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source_file",
                              "json": "sourceFile,omitempty"
                            },
                            "x-order": 17
                          },
                          "latestValues": {
                            "type": "object",
                            "x-go-type-skip-optional-pointer": true,
                            "maxProperties": 100,
                            "additionalProperties": {
                              "type": "number",
                              "format": "double"
                            },
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "Each figure's value in the newest reading that carries it; empty before the first reading.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "latest_values"
                            },
                            "x-order": 18
                          },
                          "latestReadingDate": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "nullable": true,
                            "description": "Day of the newest reading; null before the first reading.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "latest_reading_date"
                            },
                            "x-order": 19
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 20,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 21,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      }
                    },
                    "historyWindow": {
                      "x-go-type": "metric_definitionv1beta3.HistoryWindow",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                        "name": "metric_definitionv1beta3"
                      },
                      "description": "What the organization's plan let this read show; the answer carries no row dated before `historyWindow.earliestShown`.",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "days",
                        "earliestShown",
                        "earliestKept",
                        "narrowed",
                        "followersAtStart"
                      ],
                      "properties": {
                        "days": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 0,
                          "description": "The organization's `BlowhornAnalyticsHistoryDays`: how many days back from today (UTC) the read may show. 999999999999 is unlimited."
                        },
                        "earliestShown": {
                          "type": "string",
                          "format": "date",
                          "x-go-type": "core.Date",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "The first day the read may show: today (UTC) minus `days`, and never before 1970-01-01, so that an unlimited `days` (999999999999) answers 1970-01-01 and not a date no calendar holds. A row dated before it is never returned."
                        },
                        "earliestKept": {
                          "type": "string",
                          "format": "date",
                          "nullable": true,
                          "x-go-type": "core.Date",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "The earliest day kept for what the read selects (its subjects and platform), whatever the window; null when nothing is kept. It is how a client says how much history waits behind the window."
                        },
                        "narrowed": {
                          "type": "boolean",
                          "description": "True when the window hid rows the request's range would otherwise have reached: a kept row for what the read selects falls inside `since` and `until` and before `earliestShown`."
                        },
                        "followersAtStart": {
                          "type": "number",
                          "format": "double",
                          "minimum": 0,
                          "nullable": true,
                          "description": "The follower level as of the window's first day, answered as one figure so that a chart has its starting point though the days before it are hidden. The sum, over the subjects the read selects, of each one's newest `followers` reading on or before `earliestShown` (a level adds at one moment); a subject with no such reading adds nothing, and the figure is null when none has one."
                        }
                      }
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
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
          "analytics"
        ],
        "summary": "Create or update activities",
        "operationId": "upsertActivities",
        "description": "Upserts each activity by (`subjectId`, `platformRef`) and answers the stored\nrows in request order, with their IDs. A row is the stored activity of the\nsubject whose `platformRef` or any alias equals the write's `platformRef`\nor any of its `platformRefAliases`; the stored row keeps its\n`platformRef`, and gains every address of the write other than it\n(its aliases and, when matched through an alias, its `platformRef`); a write or a join that would leave a row with\nmore than 8 aliases answers 400 and writes nothing. A write whose\naddresses match two stored activities joins them in the same transaction. Every matched row joins the oldest by `createdAt`, which is\nkept with its `platformRef` and `id`. A reading date both rows hold keeps one reading under the\nexisting `readAt` rule (the newer `readAt` wins); other readings and every address move onto the\nkept row, which keeps its own fields and takes the other's only where its own is empty, and the\nkept row's `latestValues` and `latestReadingDate` are recomputed from the readings it then holds.\nA join moves `title`, `titleSource` and `titleReadAt` together, taking the three from the row\nwith the newer `titleReadAt`. The other rows are deleted. A write answers `409`\nwhen it names a `platformRef` among its own `platformRefAliases`. An omitted optional field keeps its\nstored value. A row that carries `title` without both `titleSource` and `titleReadAt`, or\neither of them without `title`, answers 400 and nothing is written. A write whose `titleReadAt` is\nolder than the stored one keeps the stored `title`, `titleSource` and `titleReadAt`. A subject or content item that is not the organization's\nanswers 404. All rows are written or none; a row named twice in one batch\n(two rows of one `subjectId` that share a `platformRef` or an address in `platformRefAliases`; the same address under two subjects names two activities) answers 400. Authorization: a live member of the session organization, the\nrule of the ledger writes these replace.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives a 404, as for an unknown resource; on `getWorkspaces` and `getWorkspaceById` that 404 carries the `OrganizationNotFoundError` JSON body. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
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
                "description": "Activities to write in one request.",
                "required": [
                  "activities"
                ],
                "properties": {
                  "activities": {
                    "type": "array",
                    "description": "The rows.",
                    "minItems": 1,
                    "maxItems": 500,
                    "items": {
                      "x-go-type": "ActivityPayload",
                      "type": "object",
                      "additionalProperties": false,
                      "description": "One activity to write, upserted by (`subjectId`, `platformRef`), or by any `platformRefAliases` address the subject's stored activity holds, so the write that names a post by its other address updates the same row. Its latest figures come from its readings and are not client-settable.",
                      "required": [
                        "subjectId",
                        "platformRef",
                        "kind"
                      ],
                      "properties": {
                        "subjectId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "SubjectID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "subject_id"
                          }
                        },
                        "platformRef": {
                          "type": "string",
                          "minLength": 1,
                          "maxLength": 512,
                          "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "platform_ref"
                          }
                        },
                        "platformRefAliases": {
                          "type": "array",
                          "maxItems": 8,
                          "uniqueItems": true,
                          "description": "Other identifiers of the same post, each in the form of `platformRef` and never `platformRef` itself. The addresses of a post only accumulate: the stored row keeps its `platformRef` and every alias it has, and gains every address of the write other than the stored `platformRef`, the write's aliases and, when the row was matched through an alias, the write's own `platformRef`. A write cannot remove one.",
                          "items": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 512
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "platform_ref_aliases",
                            "json": "platformRefAliases,omitempty"
                          }
                        },
                        "kind": {
                          "type": "string",
                          "enum": [
                            "post",
                            "video",
                            "submission",
                            "comment",
                            "release"
                          ],
                          "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "kind"
                          }
                        },
                        "publishedAt": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "When the activity was published; null when the source does not say.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "published_at",
                            "json": "publishedAt,omitempty"
                          }
                        },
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
                            "db": "content_item_id",
                            "json": "contentItemId,omitempty"
                          }
                        },
                        "title": {
                          "type": "string",
                          "maxLength": 3000,
                          "description": "The post's title or opening text, for display; omitted when unknown.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "title",
                            "json": "title,omitempty"
                          }
                        },
                        "titleSource": {
                          "x-go-type": "metric_definitionv1beta3.MetricSource",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                            "name": "metric_definitionv1beta3"
                          },
                          "description": "How the `title` was obtained. Required with `title`, and refused without it: a row that carries `title` without both `titleSource` and `titleReadAt`, or either of them without `title`, answers 400. The three are stored, kept and joined together, and an older `titleReadAt` never replaces a newer one.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "title_source",
                            "json": "titleSource,omitempty"
                          },
                          "type": "string",
                          "enum": [
                            "export",
                            "api",
                            "page"
                          ],
                          "x-enum-varnames": [
                            "MetricSourceExport",
                            "MetricSourceApi",
                            "MetricSourcePage"
                          ]
                        },
                        "titleReadAt": {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type": "core.Time",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "When the `title` was read from its source. Required with `title` and refused without it, as for `titleSource`.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "title_read_at",
                            "json": "titleReadAt,omitempty"
                          }
                        },
                        "link": {
                          "type": "string",
                          "maxLength": 2048,
                          "description": "Address of the post, for display; omitted when unknown.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "link",
                            "json": "link,omitempty"
                          }
                        },
                        "postType": {
                          "type": "string",
                          "maxLength": 64,
                          "nullable": true,
                          "description": "The post's type as the platform or export gives it (for example `Organic`); omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "post_type",
                            "json": "postType,omitempty"
                          }
                        },
                        "postedBy": {
                          "type": "string",
                          "maxLength": 255,
                          "nullable": true,
                          "description": "Who posted the activity, as the platform or export names them; omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "posted_by",
                            "json": "postedBy,omitempty"
                          }
                        },
                        "audience": {
                          "type": "string",
                          "maxLength": 255,
                          "nullable": true,
                          "description": "The audience the activity was shown to, as named by the platform or export; omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "audience",
                            "json": "audience,omitempty"
                          }
                        },
                        "contentType": {
                          "type": "string",
                          "maxLength": 64,
                          "nullable": true,
                          "description": "The content type of the activity as named by the platform or export; omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "content_type",
                            "json": "contentType,omitempty"
                          }
                        },
                        "contentRow": {
                          "type": "integer",
                          "nullable": true,
                          "minimum": 0,
                          "description": "The content row the activity matched; omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "content_row",
                            "json": "contentRow,omitempty"
                          }
                        },
                        "contentProfile": {
                          "type": "string",
                          "maxLength": 255,
                          "nullable": true,
                          "description": "The profile whose promotion link matched, for an activity shared by several profiles; omitted or null keeps the stored value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "content_profile",
                            "json": "contentProfile,omitempty"
                          }
                        },
                        "sourceFile": {
                          "type": "string",
                          "maxLength": 1024,
                          "description": "The export file the activity was read from; empty when it did not come from a file export.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "source_file",
                            "json": "sourceFile,omitempty"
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
        "responses": {
          "200": {
            "description": "The stored activities",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The stored activities.",
                  "required": [
                    "activities"
                  ],
                  "properties": {
                    "activities": {
                      "type": "array",
                      "description": "The rows.",
                      "minItems": 0,
                      "maxItems": 500,
                      "items": {
                        "x-go-type": "Activity",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Activity Schema",
                        "description": "A post, video, submission, comment or release of a subject, with its latest figures. Stored in\n`activities`, keyed by (`organizationId`, `id`) and unique on (`organizationId`, `subjectId`,\n`platformRef`). `latestValues` and `latestReadingDate` are maintained by the server from the\nactivity's readings, so ranking posts never reads `activity_readings`.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "subjectId",
                          "platformRef",
                          "kind",
                          "latestValues",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
                            },
                            "x-order": 1
                          },
                          "organizationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 2
                          },
                          "subjectId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "SubjectID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_id"
                            },
                            "x-order": 3
                          },
                          "platformRef": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 512,
                            "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform_ref"
                            },
                            "x-order": 4
                          },
                          "platformRefAliases": {
                            "type": "array",
                            "maxItems": 8,
                            "uniqueItems": true,
                            "description": "Other identifiers of the same post on its platform, each in the form of `platformRef`, so a post one platform names two ways is one row found by either. The first address stored stays `platformRef`; a LinkedIn post first written with its `urn:li:share:<id>` address keeps it and holds a `urn:li:activity:<id>` address that arrives later here. Never repeats `platformRef`. Empty when the post has no other address. Holds at most 8: a write or a join that would leave a row with more answers 400 and writes nothing.",
                            "items": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 512
                            },
                            "x-go-type": "core.StringSlice",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform_ref_aliases"
                            },
                            "x-order": 5
                          },
                          "kind": {
                            "type": "string",
                            "enum": [
                              "post",
                              "video",
                              "submission",
                              "comment",
                              "release"
                            ],
                            "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 6
                          },
                          "publishedAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the activity was published; null when the source does not say.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "published_at"
                            },
                            "x-order": 7
                          },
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
                              "db": "content_item_id",
                              "json": "contentItemId,omitempty"
                            },
                            "x-order": 8
                          },
                          "title": {
                            "type": "string",
                            "maxLength": 3000,
                            "description": "The post's title or opening text, for display; omitted when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title",
                              "json": "title,omitempty"
                            },
                            "x-order": 9
                          },
                          "titleSource": {
                            "x-go-type": "metric_definitionv1beta3.MetricSource",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How the `title` was obtained, so a storage limit on post text covers a title read from an API and leaves one read from an export. Set with the title by the write that sets it; omitted when there is no title or its source was never recorded.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title_source",
                              "json": "titleSource,omitempty"
                            },
                            "x-order": 22,
                            "type": "string",
                            "enum": [
                              "export",
                              "api",
                              "page"
                            ],
                            "x-enum-varnames": [
                              "MetricSourceExport",
                              "MetricSourceApi",
                              "MetricSourcePage"
                            ]
                          },
                          "titleReadAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the `title` was read from its source, the instant a `postText` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title_read_at",
                              "json": "titleReadAt,omitempty"
                            },
                            "x-order": 23
                          },
                          "link": {
                            "type": "string",
                            "maxLength": 2048,
                            "description": "Address of the post, for display; omitted when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "link",
                              "json": "link,omitempty"
                            },
                            "x-order": 10
                          },
                          "postType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The post's type as the platform or export gives it (for example `Organic`); null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "post_type"
                            },
                            "x-order": 11
                          },
                          "postedBy": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "Who posted the activity, as the platform or export names them; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "posted_by"
                            },
                            "x-order": 12
                          },
                          "audience": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The audience the activity was shown to, as named by the platform or export; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "audience"
                            },
                            "x-order": 13
                          },
                          "contentType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The content type of the activity as named by the platform or export; null until one is named, then the last one named is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_type"
                            },
                            "x-order": 14
                          },
                          "contentRow": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The content row the activity matched; null until a match is recorded, then the last matched row is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_row"
                            },
                            "x-order": 15
                          },
                          "contentProfile": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The profile whose promotion link matched, for an activity shared by several profiles; null until one is recorded, then the last one recorded is kept.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_profile"
                            },
                            "x-order": 16
                          },
                          "sourceFile": {
                            "type": "string",
                            "maxLength": 1024,
                            "description": "The export file the activity was read from; empty when it did not come from a file export.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source_file",
                              "json": "sourceFile,omitempty"
                            },
                            "x-order": 17
                          },
                          "latestValues": {
                            "type": "object",
                            "x-go-type-skip-optional-pointer": true,
                            "maxProperties": 100,
                            "additionalProperties": {
                              "type": "number",
                              "format": "double"
                            },
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "Each figure's value in the newest reading that carries it; empty before the first reading.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "latest_values"
                            },
                            "x-order": 18
                          },
                          "latestReadingDate": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "nullable": true,
                            "description": "Day of the newest reading; null before the first reading.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "latest_reading_date"
                            },
                            "x-order": 19
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 20,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 21,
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
            "description": "Conflict - either the call needs an organization and none was named (`organization_selection_required`, as `OrganizationSelectionRequired`), or a row names its own `platformRef` among its aliases, a MeshKit error naming the row. Nothing is written.",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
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
                    },
                    {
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
                  ]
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
      "ActivityWriteConflict": {
        "description": "Conflict - either the call needs an organization and none was named (`organization_selection_required`, as `OrganizationSelectionRequired`), or a row names its own `platformRef` among its aliases, a MeshKit error naming the row. Nothing is written.",
        "content": {
          "application/json": {
            "schema": {
              "oneOf": [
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
                },
                {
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
              ]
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
      "subjectId": {
        "name": "subjectId",
        "in": "query",
        "required": false,
        "description": "Only rows of these subjects (repeatable).",
        "schema": {
          "type": "array",
          "maxItems": 200,
          "items": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          }
        }
      },
      "platform": {
        "name": "platform",
        "in": "query",
        "required": false,
        "description": "Only rows of subjects on this platform.",
        "schema": {
          "x-go-type": "platformv1beta3.Platform",
          "x-go-type-import": {
            "path": "github.com/meshery/schemas/models/v1beta3/platform",
            "name": "platformv1beta3"
          },
          "$schema": "http://json-schema.org/draft-07/schema#",
          "title": "Platform Schema",
          "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first.\n",
          "type": "string",
          "enum": [
            "linkedin",
            "x",
            "reddit",
            "hn",
            "slack",
            "bluesky",
            "github",
            "blog",
            "youtube",
            "tiktok",
            "instagram",
            "facebook",
            "whatsapp",
            "layer5",
            "meshery"
          ],
          "x-ts-const": "Platforms",
          "x-enum-varnames": [
            "PlatformLinkedin",
            "PlatformX",
            "PlatformReddit",
            "PlatformHn",
            "PlatformSlack",
            "PlatformBluesky",
            "PlatformGithub",
            "PlatformBlog",
            "PlatformYoutube",
            "PlatformTiktok",
            "PlatformInstagram",
            "PlatformFacebook",
            "PlatformWhatsapp",
            "PlatformLayer5",
            "PlatformMeshery"
          ]
        }
      },
      "since": {
        "name": "since",
        "in": "query",
        "required": false,
        "description": "Only rows published on or after this day (inclusive); a day is a UTC calendar day.",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only rows published on or before this day (inclusive); a day is a UTC calendar day.",
        "schema": {
          "type": "string",
          "format": "date"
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
      "currentOrgId": {
        "name": "X-Current-Orgid",
        "in": "header",
        "required": false,
        "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives a 404, as for an unknown resource; on `getWorkspaces` and `getWorkspaceById` that 404 carries the `OrganizationNotFoundError` JSON body. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
        "schema": {
          "type": "string",
          "minLength": 36,
          "maxLength": 36,
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
        }
      },
      "kind": {
        "name": "kind",
        "in": "query",
        "required": false,
        "description": "Only activities of this kind.",
        "schema": {
          "type": "string",
          "enum": [
            "post",
            "video",
            "submission",
            "comment",
            "release"
          ]
        }
      },
      "contentItemId": {
        "name": "contentItemId",
        "in": "query",
        "required": false,
        "description": "Only activities this content item posted.",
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
      "platformRef": {
        "name": "platformRef",
        "in": "query",
        "required": false,
        "description": "Only the activity with this identifier on its platform: the one whose `platformRef` or one of whose `platformRefAliases` it is.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 512
        }
      },
      "rankBy": {
        "name": "rankBy",
        "in": "query",
        "required": false,
        "description": "Order by this figure of `latestValues` (a catalog key) instead of by `publishedAt`. Requires `since`. A ranked read is not a snapshot: a row whose figure changes between two pages can be skipped or read twice.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 64,
          "pattern": "^[a-z][A-Za-z0-9]*$"
        }
      }
    },
    "schemas": {
      "Activity": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Activity Schema",
        "description": "A post, video, submission, comment or release of a subject, with its latest figures. Stored in\n`activities`, keyed by (`organizationId`, `id`) and unique on (`organizationId`, `subjectId`,\n`platformRef`). `latestValues` and `latestReadingDate` are maintained by the server from the\nactivity's readings, so ranking posts never reads `activity_readings`.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "subjectId",
          "platformRef",
          "kind",
          "latestValues",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id"
            },
            "x-order": 1
          },
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id"
            },
            "x-order": 2
          },
          "subjectId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "SubjectID",
            "x-oapi-codegen-extra-tags": {
              "db": "subject_id"
            },
            "x-order": 3
          },
          "platformRef": {
            "type": "string",
            "minLength": 1,
            "maxLength": 512,
            "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform_ref"
            },
            "x-order": 4
          },
          "platformRefAliases": {
            "type": "array",
            "maxItems": 8,
            "uniqueItems": true,
            "description": "Other identifiers of the same post on its platform, each in the form of `platformRef`, so a post one platform names two ways is one row found by either. The first address stored stays `platformRef`; a LinkedIn post first written with its `urn:li:share:<id>` address keeps it and holds a `urn:li:activity:<id>` address that arrives later here. Never repeats `platformRef`. Empty when the post has no other address. Holds at most 8: a write or a join that would leave a row with more answers 400 and writes nothing.",
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 512
            },
            "x-go-type": "core.StringSlice",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "platform_ref_aliases"
            },
            "x-order": 5
          },
          "kind": {
            "type": "string",
            "enum": [
              "post",
              "video",
              "submission",
              "comment",
              "release"
            ],
            "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 6
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the activity was published; null when the source does not say.",
            "x-oapi-codegen-extra-tags": {
              "db": "published_at"
            },
            "x-order": 7
          },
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
              "db": "content_item_id",
              "json": "contentItemId,omitempty"
            },
            "x-order": 8
          },
          "title": {
            "type": "string",
            "maxLength": 3000,
            "description": "The post's title or opening text, for display; omitted when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "title",
              "json": "title,omitempty"
            },
            "x-order": 9
          },
          "titleSource": {
            "x-go-type": "metric_definitionv1beta3.MetricSource",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How the `title` was obtained, so a storage limit on post text covers a title read from an API and leaves one read from an export. Set with the title by the write that sets it; omitted when there is no title or its source was never recorded.",
            "x-oapi-codegen-extra-tags": {
              "db": "title_source",
              "json": "titleSource,omitempty"
            },
            "x-order": 22,
            "type": "string",
            "enum": [
              "export",
              "api",
              "page"
            ],
            "x-enum-varnames": [
              "MetricSourceExport",
              "MetricSourceApi",
              "MetricSourcePage"
            ]
          },
          "titleReadAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the `title` was read from its source, the instant a `postText` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
            "x-oapi-codegen-extra-tags": {
              "db": "title_read_at",
              "json": "titleReadAt,omitempty"
            },
            "x-order": 23
          },
          "link": {
            "type": "string",
            "maxLength": 2048,
            "description": "Address of the post, for display; omitted when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "link",
              "json": "link,omitempty"
            },
            "x-order": 10
          },
          "postType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The post's type as the platform or export gives it (for example `Organic`); null until one is named, then the last one named is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "post_type"
            },
            "x-order": 11
          },
          "postedBy": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "Who posted the activity, as the platform or export names them; null until one is named, then the last one named is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "posted_by"
            },
            "x-order": 12
          },
          "audience": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The audience the activity was shown to, as named by the platform or export; null until one is named, then the last one named is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "audience"
            },
            "x-order": 13
          },
          "contentType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The content type of the activity as named by the platform or export; null until one is named, then the last one named is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_type"
            },
            "x-order": 14
          },
          "contentRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The content row the activity matched; null until a match is recorded, then the last matched row is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_row"
            },
            "x-order": 15
          },
          "contentProfile": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The profile whose promotion link matched, for an activity shared by several profiles; null until one is recorded, then the last one recorded is kept.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_profile"
            },
            "x-order": 16
          },
          "sourceFile": {
            "type": "string",
            "maxLength": 1024,
            "description": "The export file the activity was read from; empty when it did not come from a file export.",
            "x-oapi-codegen-extra-tags": {
              "db": "source_file",
              "json": "sourceFile,omitempty"
            },
            "x-order": 17
          },
          "latestValues": {
            "type": "object",
            "x-go-type-skip-optional-pointer": true,
            "maxProperties": 100,
            "additionalProperties": {
              "type": "number",
              "format": "double"
            },
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Each figure's value in the newest reading that carries it; empty before the first reading.",
            "x-oapi-codegen-extra-tags": {
              "db": "latest_values"
            },
            "x-order": 18
          },
          "latestReadingDate": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "nullable": true,
            "description": "Day of the newest reading; null before the first reading.",
            "x-oapi-codegen-extra-tags": {
              "db": "latest_reading_date"
            },
            "x-order": 19
          },
          "createdAt": {
            "description": "Timestamp of row creation.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 20,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of the last write to the row.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 21,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "ActivityPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "One activity to write, upserted by (`subjectId`, `platformRef`), or by any `platformRefAliases` address the subject's stored activity holds, so the write that names a post by its other address updates the same row. Its latest figures come from its readings and are not client-settable.",
        "required": [
          "subjectId",
          "platformRef",
          "kind"
        ],
        "properties": {
          "subjectId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "SubjectID",
            "x-oapi-codegen-extra-tags": {
              "db": "subject_id"
            }
          },
          "platformRef": {
            "type": "string",
            "minLength": 1,
            "maxLength": 512,
            "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform_ref"
            }
          },
          "platformRefAliases": {
            "type": "array",
            "maxItems": 8,
            "uniqueItems": true,
            "description": "Other identifiers of the same post, each in the form of `platformRef` and never `platformRef` itself. The addresses of a post only accumulate: the stored row keeps its `platformRef` and every alias it has, and gains every address of the write other than the stored `platformRef`, the write's aliases and, when the row was matched through an alias, the write's own `platformRef`. A write cannot remove one.",
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 512
            },
            "x-oapi-codegen-extra-tags": {
              "db": "platform_ref_aliases",
              "json": "platformRefAliases,omitempty"
            }
          },
          "kind": {
            "type": "string",
            "enum": [
              "post",
              "video",
              "submission",
              "comment",
              "release"
            ],
            "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            }
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the activity was published; null when the source does not say.",
            "x-oapi-codegen-extra-tags": {
              "db": "published_at",
              "json": "publishedAt,omitempty"
            }
          },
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
              "db": "content_item_id",
              "json": "contentItemId,omitempty"
            }
          },
          "title": {
            "type": "string",
            "maxLength": 3000,
            "description": "The post's title or opening text, for display; omitted when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "title",
              "json": "title,omitempty"
            }
          },
          "titleSource": {
            "x-go-type": "metric_definitionv1beta3.MetricSource",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How the `title` was obtained. Required with `title`, and refused without it: a row that carries `title` without both `titleSource` and `titleReadAt`, or either of them without `title`, answers 400. The three are stored, kept and joined together, and an older `titleReadAt` never replaces a newer one.",
            "x-oapi-codegen-extra-tags": {
              "db": "title_source",
              "json": "titleSource,omitempty"
            },
            "type": "string",
            "enum": [
              "export",
              "api",
              "page"
            ],
            "x-enum-varnames": [
              "MetricSourceExport",
              "MetricSourceApi",
              "MetricSourcePage"
            ]
          },
          "titleReadAt": {
            "type": "string",
            "format": "date-time",
            "x-go-type": "core.Time",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the `title` was read from its source. Required with `title` and refused without it, as for `titleSource`.",
            "x-oapi-codegen-extra-tags": {
              "db": "title_read_at",
              "json": "titleReadAt,omitempty"
            }
          },
          "link": {
            "type": "string",
            "maxLength": 2048,
            "description": "Address of the post, for display; omitted when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "link",
              "json": "link,omitempty"
            }
          },
          "postType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The post's type as the platform or export gives it (for example `Organic`); omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "post_type",
              "json": "postType,omitempty"
            }
          },
          "postedBy": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "Who posted the activity, as the platform or export names them; omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "posted_by",
              "json": "postedBy,omitempty"
            }
          },
          "audience": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The audience the activity was shown to, as named by the platform or export; omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "audience",
              "json": "audience,omitempty"
            }
          },
          "contentType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The content type of the activity as named by the platform or export; omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_type",
              "json": "contentType,omitempty"
            }
          },
          "contentRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The content row the activity matched; omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_row",
              "json": "contentRow,omitempty"
            }
          },
          "contentProfile": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The profile whose promotion link matched, for an activity shared by several profiles; omitted or null keeps the stored value.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_profile",
              "json": "contentProfile,omitempty"
            }
          },
          "sourceFile": {
            "type": "string",
            "maxLength": 1024,
            "description": "The export file the activity was read from; empty when it did not come from a file export.",
            "x-oapi-codegen-extra-tags": {
              "db": "source_file",
              "json": "sourceFile,omitempty"
            }
          }
        }
      },
      "ActivitiesPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Activities to write in one request.",
        "required": [
          "activities"
        ],
        "properties": {
          "activities": {
            "type": "array",
            "description": "The rows.",
            "minItems": 1,
            "maxItems": 500,
            "items": {
              "x-go-type": "ActivityPayload",
              "type": "object",
              "additionalProperties": false,
              "description": "One activity to write, upserted by (`subjectId`, `platformRef`), or by any `platformRefAliases` address the subject's stored activity holds, so the write that names a post by its other address updates the same row. Its latest figures come from its readings and are not client-settable.",
              "required": [
                "subjectId",
                "platformRef",
                "kind"
              ],
              "properties": {
                "subjectId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  }
                },
                "platformRef": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref"
                  }
                },
                "platformRefAliases": {
                  "type": "array",
                  "maxItems": 8,
                  "uniqueItems": true,
                  "description": "Other identifiers of the same post, each in the form of `platformRef` and never `platformRef` itself. The addresses of a post only accumulate: the stored row keeps its `platformRef` and every alias it has, and gains every address of the write other than the stored `platformRef`, the write's aliases and, when the row was matched through an alias, the write's own `platformRef`. A write cannot remove one.",
                  "items": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 512
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref_aliases",
                    "json": "platformRefAliases,omitempty"
                  }
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "post",
                    "video",
                    "submission",
                    "comment",
                    "release"
                  ],
                  "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  }
                },
                "publishedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the activity was published; null when the source does not say.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "published_at",
                    "json": "publishedAt,omitempty"
                  }
                },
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
                    "db": "content_item_id",
                    "json": "contentItemId,omitempty"
                  }
                },
                "title": {
                  "type": "string",
                  "maxLength": 3000,
                  "description": "The post's title or opening text, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title",
                    "json": "title,omitempty"
                  }
                },
                "titleSource": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the `title` was obtained. Required with `title`, and refused without it: a row that carries `title` without both `titleSource` and `titleReadAt`, or either of them without `title`, answers 400. The three are stored, kept and joined together, and an older `titleReadAt` never replaces a newer one.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_source",
                    "json": "titleSource,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "export",
                    "api",
                    "page"
                  ],
                  "x-enum-varnames": [
                    "MetricSourceExport",
                    "MetricSourceApi",
                    "MetricSourcePage"
                  ]
                },
                "titleReadAt": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "core.Time",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the `title` was read from its source. Required with `title` and refused without it, as for `titleSource`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_read_at",
                    "json": "titleReadAt,omitempty"
                  }
                },
                "link": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "Address of the post, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "link",
                    "json": "link,omitempty"
                  }
                },
                "postType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The post's type as the platform or export gives it (for example `Organic`); omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "post_type",
                    "json": "postType,omitempty"
                  }
                },
                "postedBy": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "Who posted the activity, as the platform or export names them; omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "posted_by",
                    "json": "postedBy,omitempty"
                  }
                },
                "audience": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The audience the activity was shown to, as named by the platform or export; omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "audience",
                    "json": "audience,omitempty"
                  }
                },
                "contentType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The content type of the activity as named by the platform or export; omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_type",
                    "json": "contentType,omitempty"
                  }
                },
                "contentRow": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The content row the activity matched; omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_row",
                    "json": "contentRow,omitempty"
                  }
                },
                "contentProfile": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The profile whose promotion link matched, for an activity shared by several profiles; omitted or null keeps the stored value.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_profile",
                    "json": "contentProfile,omitempty"
                  }
                },
                "sourceFile": {
                  "type": "string",
                  "maxLength": 1024,
                  "description": "The export file the activity was read from; empty when it did not come from a file export.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source_file",
                    "json": "sourceFile,omitempty"
                  }
                }
              }
            }
          }
        }
      },
      "Activities": {
        "type": "object",
        "additionalProperties": false,
        "description": "The stored activities.",
        "required": [
          "activities"
        ],
        "properties": {
          "activities": {
            "type": "array",
            "description": "The rows.",
            "minItems": 0,
            "maxItems": 500,
            "items": {
              "x-go-type": "Activity",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Activity Schema",
              "description": "A post, video, submission, comment or release of a subject, with its latest figures. Stored in\n`activities`, keyed by (`organizationId`, `id`) and unique on (`organizationId`, `subjectId`,\n`platformRef`). `latestValues` and `latestReadingDate` are maintained by the server from the\nactivity's readings, so ranking posts never reads `activity_readings`.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "subjectId",
                "platformRef",
                "kind",
                "latestValues",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
                  },
                  "x-order": 1
                },
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 2
                },
                "subjectId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  },
                  "x-order": 3
                },
                "platformRef": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref"
                  },
                  "x-order": 4
                },
                "platformRefAliases": {
                  "type": "array",
                  "maxItems": 8,
                  "uniqueItems": true,
                  "description": "Other identifiers of the same post on its platform, each in the form of `platformRef`, so a post one platform names two ways is one row found by either. The first address stored stays `platformRef`; a LinkedIn post first written with its `urn:li:share:<id>` address keeps it and holds a `urn:li:activity:<id>` address that arrives later here. Never repeats `platformRef`. Empty when the post has no other address. Holds at most 8: a write or a join that would leave a row with more answers 400 and writes nothing.",
                  "items": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 512
                  },
                  "x-go-type": "core.StringSlice",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref_aliases"
                  },
                  "x-order": 5
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "post",
                    "video",
                    "submission",
                    "comment",
                    "release"
                  ],
                  "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 6
                },
                "publishedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the activity was published; null when the source does not say.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "published_at"
                  },
                  "x-order": 7
                },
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
                    "db": "content_item_id",
                    "json": "contentItemId,omitempty"
                  },
                  "x-order": 8
                },
                "title": {
                  "type": "string",
                  "maxLength": 3000,
                  "description": "The post's title or opening text, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title",
                    "json": "title,omitempty"
                  },
                  "x-order": 9
                },
                "titleSource": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the `title` was obtained, so a storage limit on post text covers a title read from an API and leaves one read from an export. Set with the title by the write that sets it; omitted when there is no title or its source was never recorded.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_source",
                    "json": "titleSource,omitempty"
                  },
                  "x-order": 22,
                  "type": "string",
                  "enum": [
                    "export",
                    "api",
                    "page"
                  ],
                  "x-enum-varnames": [
                    "MetricSourceExport",
                    "MetricSourceApi",
                    "MetricSourcePage"
                  ]
                },
                "titleReadAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the `title` was read from its source, the instant a `postText` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_read_at",
                    "json": "titleReadAt,omitempty"
                  },
                  "x-order": 23
                },
                "link": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "Address of the post, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "link",
                    "json": "link,omitempty"
                  },
                  "x-order": 10
                },
                "postType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The post's type as the platform or export gives it (for example `Organic`); null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "post_type"
                  },
                  "x-order": 11
                },
                "postedBy": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "Who posted the activity, as the platform or export names them; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "posted_by"
                  },
                  "x-order": 12
                },
                "audience": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The audience the activity was shown to, as named by the platform or export; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "audience"
                  },
                  "x-order": 13
                },
                "contentType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The content type of the activity as named by the platform or export; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_type"
                  },
                  "x-order": 14
                },
                "contentRow": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The content row the activity matched; null until a match is recorded, then the last matched row is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_row"
                  },
                  "x-order": 15
                },
                "contentProfile": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The profile whose promotion link matched, for an activity shared by several profiles; null until one is recorded, then the last one recorded is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_profile"
                  },
                  "x-order": 16
                },
                "sourceFile": {
                  "type": "string",
                  "maxLength": 1024,
                  "description": "The export file the activity was read from; empty when it did not come from a file export.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source_file",
                    "json": "sourceFile,omitempty"
                  },
                  "x-order": 17
                },
                "latestValues": {
                  "type": "object",
                  "x-go-type-skip-optional-pointer": true,
                  "maxProperties": 100,
                  "additionalProperties": {
                    "type": "number",
                    "format": "double"
                  },
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "Each figure's value in the newest reading that carries it; empty before the first reading.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "latest_values"
                  },
                  "x-order": 18
                },
                "latestReadingDate": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "nullable": true,
                  "description": "Day of the newest reading; null before the first reading.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "latest_reading_date"
                  },
                  "x-order": 19
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 20,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 21,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "ActivityPage": {
        "type": "object",
        "description": "One cursor page of activities.",
        "additionalProperties": false,
        "required": [
          "activities",
          "nextCursor",
          "historyWindow"
        ],
        "properties": {
          "activities": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "Activity",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Activity Schema",
              "description": "A post, video, submission, comment or release of a subject, with its latest figures. Stored in\n`activities`, keyed by (`organizationId`, `id`) and unique on (`organizationId`, `subjectId`,\n`platformRef`). `latestValues` and `latestReadingDate` are maintained by the server from the\nactivity's readings, so ranking posts never reads `activity_readings`.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "subjectId",
                "platformRef",
                "kind",
                "latestValues",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
                  },
                  "x-order": 1
                },
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 2
                },
                "subjectId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  },
                  "x-order": 3
                },
                "platformRef": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The post's identifier on its platform: a LinkedIn URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`), `youtube:video:<id>`, `at://<did>/app.bsky.feed.post/<rkey>`, `x:status:<id>`, `hn:item:<id>`, `slack:message:<team>:<channel>:<ts>`, `instagram:media:<id>`, `github:comment:<repository id>:<comment id>` or, for a release, `github:release:<repository id>:<release id>`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref"
                  },
                  "x-order": 4
                },
                "platformRefAliases": {
                  "type": "array",
                  "maxItems": 8,
                  "uniqueItems": true,
                  "description": "Other identifiers of the same post on its platform, each in the form of `platformRef`, so a post one platform names two ways is one row found by either. The first address stored stays `platformRef`; a LinkedIn post first written with its `urn:li:share:<id>` address keeps it and holds a `urn:li:activity:<id>` address that arrives later here. Never repeats `platformRef`. Empty when the post has no other address. Holds at most 8: a write or a join that would leave a row with more answers 400 and writes nothing.",
                  "items": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 512
                  },
                  "x-go-type": "core.StringSlice",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_ref_aliases"
                  },
                  "x-order": 5
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "post",
                    "video",
                    "submission",
                    "comment",
                    "release"
                  ],
                  "description": "What the activity is. A message is a `post`; a published release of a repository is a `release`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 6
                },
                "publishedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the activity was published; null when the source does not say.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "published_at"
                  },
                  "x-order": 7
                },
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
                    "db": "content_item_id",
                    "json": "contentItemId,omitempty"
                  },
                  "x-order": 8
                },
                "title": {
                  "type": "string",
                  "maxLength": 3000,
                  "description": "The post's title or opening text, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title",
                    "json": "title,omitempty"
                  },
                  "x-order": 9
                },
                "titleSource": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the `title` was obtained, so a storage limit on post text covers a title read from an API and leaves one read from an export. Set with the title by the write that sets it; omitted when there is no title or its source was never recorded.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_source",
                    "json": "titleSource,omitempty"
                  },
                  "x-order": 22,
                  "type": "string",
                  "enum": [
                    "export",
                    "api",
                    "page"
                  ],
                  "x-enum-varnames": [
                    "MetricSourceExport",
                    "MetricSourceApi",
                    "MetricSourcePage"
                  ]
                },
                "titleReadAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the `title` was read from its source, the instant a `postText` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title_read_at",
                    "json": "titleReadAt,omitempty"
                  },
                  "x-order": 23
                },
                "link": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "Address of the post, for display; omitted when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "link",
                    "json": "link,omitempty"
                  },
                  "x-order": 10
                },
                "postType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The post's type as the platform or export gives it (for example `Organic`); null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "post_type"
                  },
                  "x-order": 11
                },
                "postedBy": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "Who posted the activity, as the platform or export names them; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "posted_by"
                  },
                  "x-order": 12
                },
                "audience": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The audience the activity was shown to, as named by the platform or export; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "audience"
                  },
                  "x-order": 13
                },
                "contentType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The content type of the activity as named by the platform or export; null until one is named, then the last one named is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_type"
                  },
                  "x-order": 14
                },
                "contentRow": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The content row the activity matched; null until a match is recorded, then the last matched row is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_row"
                  },
                  "x-order": 15
                },
                "contentProfile": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The profile whose promotion link matched, for an activity shared by several profiles; null until one is recorded, then the last one recorded is kept.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_profile"
                  },
                  "x-order": 16
                },
                "sourceFile": {
                  "type": "string",
                  "maxLength": 1024,
                  "description": "The export file the activity was read from; empty when it did not come from a file export.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source_file",
                    "json": "sourceFile,omitempty"
                  },
                  "x-order": 17
                },
                "latestValues": {
                  "type": "object",
                  "x-go-type-skip-optional-pointer": true,
                  "maxProperties": 100,
                  "additionalProperties": {
                    "type": "number",
                    "format": "double"
                  },
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "Each figure's value in the newest reading that carries it; empty before the first reading.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "latest_values"
                  },
                  "x-order": 18
                },
                "latestReadingDate": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "nullable": true,
                  "description": "Day of the newest reading; null before the first reading.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "latest_reading_date"
                  },
                  "x-order": 19
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 20,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 21,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          },
          "historyWindow": {
            "x-go-type": "metric_definitionv1beta3.HistoryWindow",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "What the organization's plan let this read show; the answer carries no row dated before `historyWindow.earliestShown`.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "days",
              "earliestShown",
              "earliestKept",
              "narrowed",
              "followersAtStart"
            ],
            "properties": {
              "days": {
                "type": "integer",
                "format": "int64",
                "minimum": 0,
                "description": "The organization's `BlowhornAnalyticsHistoryDays`: how many days back from today (UTC) the read may show. 999999999999 is unlimited."
              },
              "earliestShown": {
                "type": "string",
                "format": "date",
                "x-go-type": "core.Date",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "description": "The first day the read may show: today (UTC) minus `days`, and never before 1970-01-01, so that an unlimited `days` (999999999999) answers 1970-01-01 and not a date no calendar holds. A row dated before it is never returned."
              },
              "earliestKept": {
                "type": "string",
                "format": "date",
                "nullable": true,
                "x-go-type": "core.Date",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "description": "The earliest day kept for what the read selects (its subjects and platform), whatever the window; null when nothing is kept. It is how a client says how much history waits behind the window."
              },
              "narrowed": {
                "type": "boolean",
                "description": "True when the window hid rows the request's range would otherwise have reached: a kept row for what the read selects falls inside `since` and `until` and before `earliestShown`."
              },
              "followersAtStart": {
                "type": "number",
                "format": "double",
                "minimum": 0,
                "nullable": true,
                "description": "The follower level as of the window's first day, answered as one figure so that a chart has its starting point though the days before it are hidden. The sum, over the subjects the read selects, of each one's newest `followers` reading on or before `earliestShown` (a level adds at one moment); a subject with no such reading adds nothing, and the figure is null when none has one."
              }
            }
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
          }
        }
      }
    }
  }
};

export default ActivitySchema;
