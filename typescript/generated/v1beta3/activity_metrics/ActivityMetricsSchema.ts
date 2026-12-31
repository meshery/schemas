/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ActivityMetricsSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Activity Metrics",
    "description": "OpenAPI schema for per-activity reception figures for one post, from\na page's analytics export. The posting client stores each row as an\nentry of the organization's `activity-metrics` ledger (see the ledger\nconstruct), keyed by (platform, activityRef, readingDate): a later\nexport adds a reading for its own day and never replaces another day's,\nand a re-import of the same day replaces that day's row. This construct\nnames the entry value's shape and declares the typed read over that\nledger; rows are written through the ledger routes.\nOrganization scope: the read acts only in the organization the session\nresolved to (X-Current-Orgid, then the user's selected organization),\nand only when the caller is a live member of it.\nAuthorization: the read requires View Ledger Entries (Workflow\nManagement / Ledgers) in that organization; a caller without it\nreceives a 403 before any row is read.\nSee docs/analytics-contract.md.\n",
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
      "description": "Typed reads over the organization's analytics ledgers."
    }
  ],
  "paths": {
    "/api/analytics/activity-metrics": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List per-post reception readings",
        "operationId": "listActivityMetrics",
        "x-mcp": {
          "expose": true,
          "title": "Read post reception",
          "scope": "analytics:read",
          "description": "Read-only. Returns how the organization's posts were received (LinkedIn page exports today): one row per post (`activityRef`, the post's URN, and `link`) and export day (`readingDate`), with `impressions`, `views`, `clicks`, `clickThroughRate`, `likes`, `comments`, `reposts`, `follows` and `engagementRate`. A later export adds a new reading, so a post's current figures are its row with the latest `readingDate`; never sum a post's rows. `matched` says whether the post is one of the organization's content items (`contentRow` is its row number); an unmatched post was made outside the queue and still counts as the page's reception. A null figure was blank in the export, never zero. Filter by `contentItemId` (the content item whose `promotion_link` names the post; no link means no rows), `activityRef`, `subject` (the exact page name), `platform`, and `since` and `until` days (inclusive). Rows come oldest day first; send `nextCursor` back as `cursor`, with the same filters, until it is null. `latestReadingAt` is when the newest row matching every filter but the days was recorded: rows exist only when a computer imported the page's analytics export, so a null or old value means the figures are stale. An `X-Current-Orgid` or `contentItemId` that is not a UUID, a malformed day, `since` after `until` or a cursor the server did not issue answers 400; a `contentItemId` that names no live content item of the organization answers 404."
        },
        "description": "Returns the organization's per-post reception readings from its `activity-metrics`\nledger, oldest `readingDate` first, then by `subject`, `platform` and `activityRef`. The text filters match exactly; `since` and\n`until` bound `readingDate`, both inclusive. Each row is the entry's\nvalue mapped to camelCase; a value the server cannot read as a\nActivityMetrics row (a missing key field, a figure that is not a\nnumber, another organization's `organization_id`) is left out, never\nanswered as zeros. `latestReadingAt` is the latest `updatedAt` of the\nentries that match every filter but `since`, `until` and the cursor, ignoring the days and the\ncursor; null when none does. Paging is by cursor\n(docs/http-api-design.md, cursor paging). An `X-Current-Orgid` that\nis not a UUID, a malformed day, `since` after `until`, or a cursor\nthe server did not issue for these filters answers 400.\n",
        "parameters": [
          {
            "name": "subject",
            "in": "query",
            "required": false,
            "description": "Only rows of this page, by its exact name as the export names it.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only rows on this platform (for example `linkedin`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 64
            }
          },
          {
            "name": "activityRef",
            "in": "query",
            "required": false,
            "description": "Only readings of this post, by its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) or by its link, which the server normalizes to the URN the same way the import does.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 2048
            }
          },
          {
            "name": "contentItemId",
            "in": "query",
            "required": false,
            "description": "Only readings of the post this content item's `promotion_link` names. A content item that has not posted (no link) matches no rows; an ID that names no live content item of the organization answers 404.",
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
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only rows whose `readingDate` is on or after this day (an ISO calendar date).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only rows whose `readingDate` is on or before this day (an ISO calendar date).",
            "schema": {
              "type": "string",
              "format": "date"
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
            "description": "A page of per-post reception readings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of per-post reception readings.",
                  "additionalProperties": false,
                  "required": [
                    "activityMetrics",
                    "nextCursor",
                    "latestReadingAt"
                  ],
                  "properties": {
                    "activityMetrics": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "ActivityMetrics",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Activity Metrics Schema",
                        "description": "Server-returned per-activity reception figures for one post, as stored\nas an entry of the organization's `activity-metrics` ledger; the ledger\nentry carries the envelope and this construct names the value's shape.\nOne row is one activity as one export read it, identified by\n(organizationId, platform, activityRef, readingDate): a later export adds a\nreading rather than replacing an earlier one, so the rows are a time series\nand the reading with the latest readingDate is an activity's current\nfigures. The ledger keeps one entry per key. The entry's `value` carries these\nfields in the store's snake_case column names (`reading_date`); the typed\nread answers them in the camelCase below. Re-importing an\nexport replaces that day's entry, so readers never see the same key twice\nand must not sum a post's readings. The figures come from a\nLinkedIn page content export's \"All posts\" sheet, whose header sits under\na disclaimer row; readingDate is that export's date, the day the figures\nwere true as of. `matched` records whether the row's link resolved to a\nstored content activity at import (through `content.promotion_link`,\nper-profile entries of an `all` row included); an unmatched row is kept,\nnot dropped - the post was made outside the posting client and is still the page's\nreception. Every figure is nullable: a blank figure in the source export\nis not a zero.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "platform",
                          "activityRef",
                          "readingDate",
                          "subject",
                          "link",
                          "matched",
                          "sourceFile"
                        ],
                        "properties": {
                          "organizationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "Owning organization ID.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 1
                          },
                          "platform": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "The platform the activity was posted to (today only `linkedin` produces these exports).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 2
                          },
                          "activityRef": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The activity's platform identifier, normalized to its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) so the encoded and plain spellings of one link agree. The URN kind is kept, so one post reached as both an activity URN and a share URN is two activityRefs; the exports name each post by one link, so readings of the same post line up across exports.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "activity_ref"
                            },
                            "x-order": 3
                          },
                          "readingDate": {
                            "type": "string",
                            "format": "date",
                            "description": "The export's date - the day the figures were read as of, as an ISO calendar date.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reading_date"
                            },
                            "x-order": 4
                          },
                          "subject": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The page the export belongs to, named as the source export names it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject"
                            },
                            "x-order": 5
                          },
                          "link": {
                            "type": "string",
                            "maxLength": 2048,
                            "description": "The post link as the export spelled it, before normalization to `activityRef`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "link"
                            },
                            "x-order": 6
                          },
                          "title": {
                            "type": "string",
                            "maxLength": 3000,
                            "nullable": true,
                            "description": "The post's title as the export gives it; null when the export names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "title"
                            },
                            "x-order": 7
                          },
                          "postType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The post's type as the export gives it (for example `Organic`); null when the export names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "post_type"
                            },
                            "x-order": 8
                          },
                          "postedBy": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "Who the export says posted the activity; null when the export names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "posted_by"
                            },
                            "x-order": 9
                          },
                          "createdDate": {
                            "type": "string",
                            "format": "date",
                            "nullable": true,
                            "description": "The day the activity was created, as an ISO calendar date; null when the export names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_date"
                            },
                            "x-order": 10
                          },
                          "audience": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The audience the export names for the activity; null when it names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "audience"
                            },
                            "x-order": 11
                          },
                          "contentType": {
                            "type": "string",
                            "maxLength": 64,
                            "nullable": true,
                            "description": "The content type the export names for the activity; null when it names none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_type"
                            },
                            "x-order": 12
                          },
                          "impressions": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Impressions the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "impressions"
                            },
                            "x-order": 13
                          },
                          "views": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Views the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "views"
                            },
                            "x-order": 14
                          },
                          "offsiteViews": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Offsite views the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "offsite_views"
                            },
                            "x-order": 15
                          },
                          "clicks": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Clicks the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "clicks"
                            },
                            "x-order": 16
                          },
                          "clickThroughRate": {
                            "type": "number",
                            "format": "double",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Click-through rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "click_through_rate"
                            },
                            "x-order": 17
                          },
                          "likes": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Likes the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "likes"
                            },
                            "x-order": 18
                          },
                          "comments": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Comments the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "comments"
                            },
                            "x-order": 19
                          },
                          "reposts": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Reposts the activity had gathered by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reposts"
                            },
                            "x-order": 20
                          },
                          "follows": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Follows the activity had produced by the reading date; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "follows"
                            },
                            "x-order": 21
                          },
                          "engagementRate": {
                            "type": "number",
                            "format": "double",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Engagement rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "engagement_rate"
                            },
                            "x-order": 22
                          },
                          "matched": {
                            "type": "boolean",
                            "description": "Whether the activity's link resolved to a stored content activity at import.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "matched"
                            },
                            "x-order": 23
                          },
                          "contentRow": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The content row the activity matched, when it matched; null for an unmatched activity.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_row"
                            },
                            "x-order": 24
                          },
                          "contentProfile": {
                            "type": "string",
                            "maxLength": 255,
                            "nullable": true,
                            "description": "The profile whose promotion link matched, for a matched activity shared by several profiles; null when no single profile matched.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_profile"
                            },
                            "x-order": 25
                          },
                          "sourceFile": {
                            "type": "string",
                            "maxLength": 1024,
                            "description": "The export file the row was read from; empty when the row did not come from a file export.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source_file"
                            },
                            "x-order": 26
                          }
                        }
                      }
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
                    },
                    "latestReadingAt": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "description": "When the newest reading matching every filter but `since`, `until` and the cursor was recorded; null when there is none. Rows exist only when a computer imported the page's analytics export, so this says how fresh the figures are."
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
      "subject": {
        "name": "subject",
        "in": "query",
        "required": false,
        "description": "Only rows of this page, by its exact name as the export names it.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "platform": {
        "name": "platform",
        "in": "query",
        "required": false,
        "description": "Only rows on this platform (for example `linkedin`).",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 64
        }
      },
      "since": {
        "name": "since",
        "in": "query",
        "required": false,
        "description": "Only rows whose `readingDate` is on or after this day (an ISO calendar date).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only rows whose `readingDate` is on or before this day (an ISO calendar date).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "activityRef": {
        "name": "activityRef",
        "in": "query",
        "required": false,
        "description": "Only readings of this post, by its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) or by its link, which the server normalizes to the URN the same way the import does.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2048
        }
      },
      "contentItemId": {
        "name": "contentItemId",
        "in": "query",
        "required": false,
        "description": "Only readings of the post this content item's `promotion_link` names. A content item that has not posted (no link) matches no rows; an ID that names no live content item of the organization answers 404.",
        "schema": {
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
    "schemas": {
      "ActivityMetrics": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Activity Metrics Schema",
        "description": "Server-returned per-activity reception figures for one post, as stored\nas an entry of the organization's `activity-metrics` ledger; the ledger\nentry carries the envelope and this construct names the value's shape.\nOne row is one activity as one export read it, identified by\n(organizationId, platform, activityRef, readingDate): a later export adds a\nreading rather than replacing an earlier one, so the rows are a time series\nand the reading with the latest readingDate is an activity's current\nfigures. The ledger keeps one entry per key. The entry's `value` carries these\nfields in the store's snake_case column names (`reading_date`); the typed\nread answers them in the camelCase below. Re-importing an\nexport replaces that day's entry, so readers never see the same key twice\nand must not sum a post's readings. The figures come from a\nLinkedIn page content export's \"All posts\" sheet, whose header sits under\na disclaimer row; readingDate is that export's date, the day the figures\nwere true as of. `matched` records whether the row's link resolved to a\nstored content activity at import (through `content.promotion_link`,\nper-profile entries of an `all` row included); an unmatched row is kept,\nnot dropped - the post was made outside the posting client and is still the page's\nreception. Every figure is nullable: a blank figure in the source export\nis not a zero.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "platform",
          "activityRef",
          "readingDate",
          "subject",
          "link",
          "matched",
          "sourceFile"
        ],
        "properties": {
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "Owning organization ID.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id"
            },
            "x-order": 1
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The platform the activity was posted to (today only `linkedin` produces these exports).",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 2
          },
          "activityRef": {
            "type": "string",
            "maxLength": 255,
            "description": "The activity's platform identifier, normalized to its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) so the encoded and plain spellings of one link agree. The URN kind is kept, so one post reached as both an activity URN and a share URN is two activityRefs; the exports name each post by one link, so readings of the same post line up across exports.",
            "x-oapi-codegen-extra-tags": {
              "db": "activity_ref"
            },
            "x-order": 3
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The export's date - the day the figures were read as of, as an ISO calendar date.",
            "x-oapi-codegen-extra-tags": {
              "db": "reading_date"
            },
            "x-order": 4
          },
          "subject": {
            "type": "string",
            "maxLength": 255,
            "description": "The page the export belongs to, named as the source export names it.",
            "x-oapi-codegen-extra-tags": {
              "db": "subject"
            },
            "x-order": 5
          },
          "link": {
            "type": "string",
            "maxLength": 2048,
            "description": "The post link as the export spelled it, before normalization to `activityRef`.",
            "x-oapi-codegen-extra-tags": {
              "db": "link"
            },
            "x-order": 6
          },
          "title": {
            "type": "string",
            "maxLength": 3000,
            "nullable": true,
            "description": "The post's title as the export gives it; null when the export names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "title"
            },
            "x-order": 7
          },
          "postType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The post's type as the export gives it (for example `Organic`); null when the export names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "post_type"
            },
            "x-order": 8
          },
          "postedBy": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "Who the export says posted the activity; null when the export names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "posted_by"
            },
            "x-order": 9
          },
          "createdDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "The day the activity was created, as an ISO calendar date; null when the export names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_date"
            },
            "x-order": 10
          },
          "audience": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The audience the export names for the activity; null when it names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "audience"
            },
            "x-order": 11
          },
          "contentType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The content type the export names for the activity; null when it names none.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_type"
            },
            "x-order": 12
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Impressions the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "impressions"
            },
            "x-order": 13
          },
          "views": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Views the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "views"
            },
            "x-order": 14
          },
          "offsiteViews": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Offsite views the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "offsite_views"
            },
            "x-order": 15
          },
          "clicks": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Clicks the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "clicks"
            },
            "x-order": 16
          },
          "clickThroughRate": {
            "type": "number",
            "format": "double",
            "nullable": true,
            "minimum": 0,
            "description": "Click-through rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "click_through_rate"
            },
            "x-order": 17
          },
          "likes": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Likes the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "likes"
            },
            "x-order": 18
          },
          "comments": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Comments the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "comments"
            },
            "x-order": 19
          },
          "reposts": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Reposts the activity had gathered by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reposts"
            },
            "x-order": 20
          },
          "follows": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Follows the activity had produced by the reading date; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "follows"
            },
            "x-order": 21
          },
          "engagementRate": {
            "type": "number",
            "format": "double",
            "nullable": true,
            "minimum": 0,
            "description": "Engagement rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "engagement_rate"
            },
            "x-order": 22
          },
          "matched": {
            "type": "boolean",
            "description": "Whether the activity's link resolved to a stored content activity at import.",
            "x-oapi-codegen-extra-tags": {
              "db": "matched"
            },
            "x-order": 23
          },
          "contentRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The content row the activity matched, when it matched; null for an unmatched activity.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_row"
            },
            "x-order": 24
          },
          "contentProfile": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The profile whose promotion link matched, for a matched activity shared by several profiles; null when no single profile matched.",
            "x-oapi-codegen-extra-tags": {
              "db": "content_profile"
            },
            "x-order": 25
          },
          "sourceFile": {
            "type": "string",
            "maxLength": 1024,
            "description": "The export file the row was read from; empty when the row did not come from a file export.",
            "x-oapi-codegen-extra-tags": {
              "db": "source_file"
            },
            "x-order": 26
          }
        }
      },
      "ActivityMetricsPayload": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Activity Metrics Payload Schema",
        "description": "Payload for recording one activity's reception figures as of one export,\nthe value of an `activity-metrics` ledger entry. Contains only\nclient-settable fields; the row has no server-generated fields, because\nthe ledger stores the value as sent (the entry envelope carries the\nentry's own timestamps), so the payload and the stored row\n(ActivityMetrics) share one field set.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "platform",
          "activityRef",
          "readingDate",
          "subject",
          "link",
          "matched",
          "sourceFile"
        ],
        "properties": {
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "Owning organization ID.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID"
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The platform the activity was posted to (today only `linkedin` produces these exports)."
          },
          "activityRef": {
            "type": "string",
            "maxLength": 255,
            "description": "The activity's platform identifier, normalized to its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) so the encoded and plain spellings of one link agree. The URN kind is kept, so one post reached as both an activity URN and a share URN is two activityRefs; the exports name each post by one link, so readings of the same post line up across exports."
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The export's date - the day the figures were read as of, as an ISO calendar date."
          },
          "subject": {
            "type": "string",
            "maxLength": 255,
            "description": "The page the export belongs to, named as the source export names it."
          },
          "link": {
            "type": "string",
            "maxLength": 2048,
            "description": "The post link as the export spelled it, before normalization to `activityRef`."
          },
          "title": {
            "type": "string",
            "maxLength": 3000,
            "nullable": true,
            "description": "The post's title as the export gives it; null when the export names none."
          },
          "postType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The post's type as the export gives it (for example `Organic`); null when the export names none."
          },
          "postedBy": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "Who the export says posted the activity; null when the export names none."
          },
          "createdDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "The day the activity was created, as an ISO calendar date; null when the export names none."
          },
          "audience": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The audience the export names for the activity; null when it names none."
          },
          "contentType": {
            "type": "string",
            "maxLength": 64,
            "nullable": true,
            "description": "The content type the export names for the activity; null when it names none."
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Impressions the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "views": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Views the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "offsiteViews": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Offsite views the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "clicks": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Clicks the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "clickThroughRate": {
            "type": "number",
            "format": "double",
            "nullable": true,
            "minimum": 0,
            "description": "Click-through rate as a fraction (0.05 is 5%); null when the export's cell is blank."
          },
          "likes": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Likes the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "comments": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Comments the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "reposts": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Reposts the activity had gathered by the reading date; null when the export's cell is blank."
          },
          "follows": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Follows the activity had produced by the reading date; null when the export's cell is blank."
          },
          "engagementRate": {
            "type": "number",
            "format": "double",
            "nullable": true,
            "minimum": 0,
            "description": "Engagement rate as a fraction (0.05 is 5%); null when the export's cell is blank."
          },
          "matched": {
            "type": "boolean",
            "description": "Whether the activity's link resolved to a stored content activity at import."
          },
          "contentRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The content row the activity matched, when it matched; null for an unmatched activity."
          },
          "contentProfile": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "description": "The profile whose promotion link matched, for a matched activity shared by several profiles; null when no single profile matched."
          },
          "sourceFile": {
            "type": "string",
            "maxLength": 1024,
            "description": "The export file the row was read from; empty when the row did not come from a file export."
          }
        }
      },
      "ActivityMetricsPage": {
        "type": "object",
        "description": "One cursor page of per-post reception readings.",
        "additionalProperties": false,
        "required": [
          "activityMetrics",
          "nextCursor",
          "latestReadingAt"
        ],
        "properties": {
          "activityMetrics": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "ActivityMetrics",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Activity Metrics Schema",
              "description": "Server-returned per-activity reception figures for one post, as stored\nas an entry of the organization's `activity-metrics` ledger; the ledger\nentry carries the envelope and this construct names the value's shape.\nOne row is one activity as one export read it, identified by\n(organizationId, platform, activityRef, readingDate): a later export adds a\nreading rather than replacing an earlier one, so the rows are a time series\nand the reading with the latest readingDate is an activity's current\nfigures. The ledger keeps one entry per key. The entry's `value` carries these\nfields in the store's snake_case column names (`reading_date`); the typed\nread answers them in the camelCase below. Re-importing an\nexport replaces that day's entry, so readers never see the same key twice\nand must not sum a post's readings. The figures come from a\nLinkedIn page content export's \"All posts\" sheet, whose header sits under\na disclaimer row; readingDate is that export's date, the day the figures\nwere true as of. `matched` records whether the row's link resolved to a\nstored content activity at import (through `content.promotion_link`,\nper-profile entries of an `all` row included); an unmatched row is kept,\nnot dropped - the post was made outside the posting client and is still the page's\nreception. Every figure is nullable: a blank figure in the source export\nis not a zero.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "platform",
                "activityRef",
                "readingDate",
                "subject",
                "link",
                "matched",
                "sourceFile"
              ],
              "properties": {
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "Owning organization ID.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 1
                },
                "platform": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "The platform the activity was posted to (today only `linkedin` produces these exports).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 2
                },
                "activityRef": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The activity's platform identifier, normalized to its URN (`urn:li:activity:<id>`, `urn:li:share:<id>` or `urn:li:ugcPost:<id>`) so the encoded and plain spellings of one link agree. The URN kind is kept, so one post reached as both an activity URN and a share URN is two activityRefs; the exports name each post by one link, so readings of the same post line up across exports.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "activity_ref"
                  },
                  "x-order": 3
                },
                "readingDate": {
                  "type": "string",
                  "format": "date",
                  "description": "The export's date - the day the figures were read as of, as an ISO calendar date.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reading_date"
                  },
                  "x-order": 4
                },
                "subject": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The page the export belongs to, named as the source export names it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject"
                  },
                  "x-order": 5
                },
                "link": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "The post link as the export spelled it, before normalization to `activityRef`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "link"
                  },
                  "x-order": 6
                },
                "title": {
                  "type": "string",
                  "maxLength": 3000,
                  "nullable": true,
                  "description": "The post's title as the export gives it; null when the export names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "title"
                  },
                  "x-order": 7
                },
                "postType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The post's type as the export gives it (for example `Organic`); null when the export names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "post_type"
                  },
                  "x-order": 8
                },
                "postedBy": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "Who the export says posted the activity; null when the export names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "posted_by"
                  },
                  "x-order": 9
                },
                "createdDate": {
                  "type": "string",
                  "format": "date",
                  "nullable": true,
                  "description": "The day the activity was created, as an ISO calendar date; null when the export names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_date"
                  },
                  "x-order": 10
                },
                "audience": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The audience the export names for the activity; null when it names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "audience"
                  },
                  "x-order": 11
                },
                "contentType": {
                  "type": "string",
                  "maxLength": 64,
                  "nullable": true,
                  "description": "The content type the export names for the activity; null when it names none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_type"
                  },
                  "x-order": 12
                },
                "impressions": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Impressions the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "impressions"
                  },
                  "x-order": 13
                },
                "views": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Views the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "views"
                  },
                  "x-order": 14
                },
                "offsiteViews": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Offsite views the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "offsite_views"
                  },
                  "x-order": 15
                },
                "clicks": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Clicks the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "clicks"
                  },
                  "x-order": 16
                },
                "clickThroughRate": {
                  "type": "number",
                  "format": "double",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Click-through rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "click_through_rate"
                  },
                  "x-order": 17
                },
                "likes": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Likes the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "likes"
                  },
                  "x-order": 18
                },
                "comments": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Comments the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "comments"
                  },
                  "x-order": 19
                },
                "reposts": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Reposts the activity had gathered by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reposts"
                  },
                  "x-order": 20
                },
                "follows": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Follows the activity had produced by the reading date; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "follows"
                  },
                  "x-order": 21
                },
                "engagementRate": {
                  "type": "number",
                  "format": "double",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Engagement rate as a fraction (0.05 is 5%); null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "engagement_rate"
                  },
                  "x-order": 22
                },
                "matched": {
                  "type": "boolean",
                  "description": "Whether the activity's link resolved to a stored content activity at import.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "matched"
                  },
                  "x-order": 23
                },
                "contentRow": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The content row the activity matched, when it matched; null for an unmatched activity.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_row"
                  },
                  "x-order": 24
                },
                "contentProfile": {
                  "type": "string",
                  "maxLength": 255,
                  "nullable": true,
                  "description": "The profile whose promotion link matched, for a matched activity shared by several profiles; null when no single profile matched.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_profile"
                  },
                  "x-order": 25
                },
                "sourceFile": {
                  "type": "string",
                  "maxLength": 1024,
                  "description": "The export file the row was read from; empty when the row did not come from a file export.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source_file"
                  },
                  "x-order": 26
                }
              }
            }
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
          },
          "latestReadingAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "When the newest reading matching every filter but `since`, `until` and the cursor was recorded; null when there is none. Rows exist only when a computer imported the page's analytics export, so this says how fresh the figures are."
          }
        }
      }
    }
  }
};

export default ActivityMetricsSchema;
