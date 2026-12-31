/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ContentMetricsSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Content Metrics",
    "description": "OpenAPI schema for daily content figures for a page, from the page's\nanalytics export. The posting client stores each row as an entry of the\norganization's `content-metrics` ledger (see the ledger construct),\nkeyed by (platform, subject, readingDate), so a later import of the same\nday replaces that day's row. This construct names the entry value's\nshape and declares the typed read over that ledger; rows are written\nthrough the ledger routes.\nOrganization scope: the read acts only in the organization the session\nresolved to (X-Current-Orgid, then the user's selected organization),\nand only when the caller is a live member of it.\nAuthorization: the read requires View Ledger Entries (Workflow\nManagement / Ledgers) in that organization; a caller without it\nreceives a 403 before any row is read.\nSee docs/analytics-contract.md.\n",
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
    "/api/analytics/content-metrics": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List daily page content figures",
        "operationId": "listContentMetrics",
        "x-mcp": {
          "expose": true,
          "title": "Read daily page content figures",
          "scope": "analytics:read",
          "description": "Read-only. Returns daily content figures of the organization's pages (LinkedIn page exports today), one row per page and day, oldest day first: `impressions`, `uniqueImpressions`, `clicks`, `reactions`, `comments`, `reposts` and the engagement rates, each with its organic and sponsored split where the export has one. Reactions, comments, reposts and the rates built on them are net of withdrawals, so they can be negative. A null figure was blank in the export, never zero. Filter by `subject` (the exact page name), `platform`, and `since` and `until` days (inclusive). Send `nextCursor` back as `cursor`, with the same filters, until it is null. `latestReadingAt` is when the newest row matching `subject` and `platform` was recorded: rows exist only when a computer imported the page's analytics export, so a null or old value means the figures are stale. An `X-Current-Orgid` that is not a UUID, a malformed day, `since` after `until` or a cursor the server did not issue answers 400."
        },
        "description": "Returns the organization's daily content figures for a page from its `content-metrics`\nledger, oldest `readingDate` first, then by `subject` and `platform`. The text filters match exactly; `since` and\n`until` bound `readingDate`, both inclusive. Each row is the entry's\nvalue mapped to camelCase; a value the server cannot read as a\nContentMetrics row (a missing key field, a figure that is not a\nnumber, another organization's `organization_id`) is left out, never\nanswered as zeros. `latestReadingAt` is the latest `updatedAt` of the\nentries that match `subject` and `platform`, ignoring the days and the\ncursor; null when none does. Paging is by cursor\n(docs/http-api-design.md, cursor paging). An `X-Current-Orgid` that\nis not a UUID, a malformed day, `since` after `until`, or a cursor\nthe server did not issue for these filters answers 400.\n",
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
            "description": "A page of daily content figures",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of daily content figures for a page.",
                  "additionalProperties": false,
                  "required": [
                    "contentMetrics",
                    "nextCursor",
                    "latestReadingAt"
                  ],
                  "properties": {
                    "contentMetrics": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "ContentMetrics",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Content Metrics Schema",
                        "description": "Server-returned daily content figures for one page, as stored as an\nentry of the organization's `content-metrics` ledger; the ledger entry\ncarries the envelope and this construct names the value's shape.\nOne row is one page on one day, keyed by (organizationId, platform,\nsubject, readingDate): the day's impressions, clicks, reactions,\ncomments and reposts, each split organic / sponsored alongside its\ntotal, plus the engagement rates the source export reports. A figure\nexists only when the export carries its column (an export without a\nsponsored breakdown records no sponsored figures), and every figure is\nnullable: a blank cell is not a zero.\nReactions, comments and reposts are net of the ones withdrawn, deleted\nor undone that day, and LinkedIn counts each such reversal as organic,\neven for an engagement with sponsored content (its share-statistics\ndocumentation says so of likes). So the organic and total figures of\nthose three, and the organic and total engagement rates built from them,\ncan be negative. Impressions, unique impressions and clicks cannot be\ntaken back, and the sponsored figures count engagements only, so those\nare never negative.\nThe ledger keeps one entry per key, so a later import of the same day\nreplaces that day's row. The entry's `value` carries these fields in the\nstore's snake_case column names (`reading_date`); the typed read answers\nthem in the camelCase below.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "platform",
                          "subject",
                          "readingDate"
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
                            "description": "The platform the page belongs to (today only `linkedin` produces these exports).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 2
                          },
                          "subject": {
                            "type": "string",
                            "description": "The page the figures describe, named as the source export names it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject"
                            },
                            "x-order": 3
                          },
                          "readingDate": {
                            "type": "string",
                            "format": "date",
                            "description": "The day the figures describe, as an ISO calendar date.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reading_date"
                            },
                            "x-order": 4
                          },
                          "impressionsOrganic": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Organic impressions that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "impressions_organic"
                            },
                            "x-order": 5
                          },
                          "impressionsSponsored": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored impressions that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "impressions_sponsored"
                            },
                            "x-order": 6
                          },
                          "impressions": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "All impressions that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "impressions"
                            },
                            "x-order": 7
                          },
                          "uniqueImpressions": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Unique impressions that day (the export reports this figure for organic only); null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "unique_impressions"
                            },
                            "x-order": 8
                          },
                          "clicksOrganic": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Organic clicks that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "clicks_organic"
                            },
                            "x-order": 9
                          },
                          "clicksSponsored": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored clicks that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "clicks_sponsored"
                            },
                            "x-order": 10
                          },
                          "clicks": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "All clicks that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "clicks"
                            },
                            "x-order": 11
                          },
                          "reactionsOrganic": {
                            "type": "integer",
                            "nullable": true,
                            "description": "Organic reactions that day, net of reactions withdrawn. LinkedIn counts a withdrawn reaction as organic even when it was given to sponsored content, so the figure is negative on a day more reactions were withdrawn than given. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reactions_organic"
                            },
                            "x-order": 12
                          },
                          "reactionsSponsored": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored reactions that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reactions_sponsored"
                            },
                            "x-order": 13
                          },
                          "reactions": {
                            "type": "integer",
                            "nullable": true,
                            "description": "All reactions that day, net of the withdrawals the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reactions"
                            },
                            "x-order": 14
                          },
                          "commentsOrganic": {
                            "type": "integer",
                            "nullable": true,
                            "description": "Organic comments that day, net of comments deleted. LinkedIn counts a deleted comment as organic even when it was made on sponsored content, so the figure is negative on a day more comments were deleted than made. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "comments_organic"
                            },
                            "x-order": 15
                          },
                          "commentsSponsored": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored comments that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "comments_sponsored"
                            },
                            "x-order": 16
                          },
                          "comments": {
                            "type": "integer",
                            "nullable": true,
                            "description": "All comments that day, net of the deletions the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "comments"
                            },
                            "x-order": 17
                          },
                          "repostsOrganic": {
                            "type": "integer",
                            "nullable": true,
                            "description": "Organic reposts that day, net of reposts undone. LinkedIn counts an undone repost as organic even when it was of sponsored content, so the figure is negative on a day more reposts were undone than made. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reposts_organic"
                            },
                            "x-order": 18
                          },
                          "repostsSponsored": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored reposts that day; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reposts_sponsored"
                            },
                            "x-order": 19
                          },
                          "reposts": {
                            "type": "integer",
                            "nullable": true,
                            "description": "All reposts that day, net of the undone reposts the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reposts"
                            },
                            "x-order": 20
                          },
                          "engagementRateOrganic": {
                            "type": "number",
                            "nullable": true,
                            "description": "Organic engagement rate that day, as the export reports it: the day's net organic engagements over its impressions, so it is negative when those engagements are. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "engagement_rate_organic"
                            },
                            "x-order": 21
                          },
                          "engagementRateSponsored": {
                            "type": "number",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Sponsored engagement rate that day, as the export reports it; null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "engagement_rate_sponsored"
                            },
                            "x-order": 22
                          },
                          "engagementRate": {
                            "type": "number",
                            "nullable": true,
                            "description": "Overall engagement rate that day, as the export reports it: negative when the day's net engagements are. Null when the export's cell is blank.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "engagement_rate"
                            },
                            "x-order": 23
                          },
                          "sourceFile": {
                            "type": "string",
                            "description": "The export file the row was read from; empty when the row did not come from a file export.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source_file"
                            },
                            "x-order": 24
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
                      "description": "When the newest row matching `subject` and `platform` was recorded, whatever the days and the cursor; null when there is none. Rows exist only when a computer imported the page's analytics export, so this says how fresh the figures are."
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
      }
    },
    "schemas": {
      "ContentMetrics": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Content Metrics Schema",
        "description": "Server-returned daily content figures for one page, as stored as an\nentry of the organization's `content-metrics` ledger; the ledger entry\ncarries the envelope and this construct names the value's shape.\nOne row is one page on one day, keyed by (organizationId, platform,\nsubject, readingDate): the day's impressions, clicks, reactions,\ncomments and reposts, each split organic / sponsored alongside its\ntotal, plus the engagement rates the source export reports. A figure\nexists only when the export carries its column (an export without a\nsponsored breakdown records no sponsored figures), and every figure is\nnullable: a blank cell is not a zero.\nReactions, comments and reposts are net of the ones withdrawn, deleted\nor undone that day, and LinkedIn counts each such reversal as organic,\neven for an engagement with sponsored content (its share-statistics\ndocumentation says so of likes). So the organic and total figures of\nthose three, and the organic and total engagement rates built from them,\ncan be negative. Impressions, unique impressions and clicks cannot be\ntaken back, and the sponsored figures count engagements only, so those\nare never negative.\nThe ledger keeps one entry per key, so a later import of the same day\nreplaces that day's row. The entry's `value` carries these fields in the\nstore's snake_case column names (`reading_date`); the typed read answers\nthem in the camelCase below.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "platform",
          "subject",
          "readingDate"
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
            "description": "The platform the page belongs to (today only `linkedin` produces these exports).",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 2
          },
          "subject": {
            "type": "string",
            "description": "The page the figures describe, named as the source export names it.",
            "x-oapi-codegen-extra-tags": {
              "db": "subject"
            },
            "x-order": 3
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The day the figures describe, as an ISO calendar date.",
            "x-oapi-codegen-extra-tags": {
              "db": "reading_date"
            },
            "x-order": 4
          },
          "impressionsOrganic": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Organic impressions that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "impressions_organic"
            },
            "x-order": 5
          },
          "impressionsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored impressions that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "impressions_sponsored"
            },
            "x-order": 6
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "All impressions that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "impressions"
            },
            "x-order": 7
          },
          "uniqueImpressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Unique impressions that day (the export reports this figure for organic only); null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "unique_impressions"
            },
            "x-order": 8
          },
          "clicksOrganic": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Organic clicks that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "clicks_organic"
            },
            "x-order": 9
          },
          "clicksSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored clicks that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "clicks_sponsored"
            },
            "x-order": 10
          },
          "clicks": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "All clicks that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "clicks"
            },
            "x-order": 11
          },
          "reactionsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic reactions that day, net of reactions withdrawn. LinkedIn counts a withdrawn reaction as organic even when it was given to sponsored content, so the figure is negative on a day more reactions were withdrawn than given. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reactions_organic"
            },
            "x-order": 12
          },
          "reactionsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored reactions that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reactions_sponsored"
            },
            "x-order": 13
          },
          "reactions": {
            "type": "integer",
            "nullable": true,
            "description": "All reactions that day, net of the withdrawals the organic figure carries, so it can be negative. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reactions"
            },
            "x-order": 14
          },
          "commentsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic comments that day, net of comments deleted. LinkedIn counts a deleted comment as organic even when it was made on sponsored content, so the figure is negative on a day more comments were deleted than made. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "comments_organic"
            },
            "x-order": 15
          },
          "commentsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored comments that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "comments_sponsored"
            },
            "x-order": 16
          },
          "comments": {
            "type": "integer",
            "nullable": true,
            "description": "All comments that day, net of the deletions the organic figure carries, so it can be negative. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "comments"
            },
            "x-order": 17
          },
          "repostsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic reposts that day, net of reposts undone. LinkedIn counts an undone repost as organic even when it was of sponsored content, so the figure is negative on a day more reposts were undone than made. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reposts_organic"
            },
            "x-order": 18
          },
          "repostsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored reposts that day; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reposts_sponsored"
            },
            "x-order": 19
          },
          "reposts": {
            "type": "integer",
            "nullable": true,
            "description": "All reposts that day, net of the undone reposts the organic figure carries, so it can be negative. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "reposts"
            },
            "x-order": 20
          },
          "engagementRateOrganic": {
            "type": "number",
            "nullable": true,
            "description": "Organic engagement rate that day, as the export reports it: the day's net organic engagements over its impressions, so it is negative when those engagements are. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "engagement_rate_organic"
            },
            "x-order": 21
          },
          "engagementRateSponsored": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored engagement rate that day, as the export reports it; null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "engagement_rate_sponsored"
            },
            "x-order": 22
          },
          "engagementRate": {
            "type": "number",
            "nullable": true,
            "description": "Overall engagement rate that day, as the export reports it: negative when the day's net engagements are. Null when the export's cell is blank.",
            "x-oapi-codegen-extra-tags": {
              "db": "engagement_rate"
            },
            "x-order": 23
          },
          "sourceFile": {
            "type": "string",
            "description": "The export file the row was read from; empty when the row did not come from a file export.",
            "x-oapi-codegen-extra-tags": {
              "db": "source_file"
            },
            "x-order": 24
          }
        }
      },
      "ContentMetricsPayload": {
        "type": "object",
        "description": "Payload for recording one day's content figures for a page, the\nvalue of a `content-metrics` ledger entry. Contains only\nclient-settable fields; the row has no server-generated fields,\nbecause the ledger stores the value as sent (the entry envelope\ncarries the entry's own timestamps), so the payload and the stored\nrow (ContentMetrics) share one field set.",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "platform",
          "subject",
          "readingDate"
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
            "description": "The platform the page belongs to (today only `linkedin` produces these exports)."
          },
          "subject": {
            "type": "string",
            "description": "The page the figures describe, named as the source export names it."
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The day the figures describe, as an ISO calendar date."
          },
          "impressionsOrganic": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Organic impressions that day; null when the export's cell is blank."
          },
          "impressionsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored impressions that day; null when the export's cell is blank."
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "All impressions that day; null when the export's cell is blank."
          },
          "uniqueImpressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Unique impressions that day (the export reports this figure for organic only); null when the export's cell is blank."
          },
          "clicksOrganic": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Organic clicks that day; null when the export's cell is blank."
          },
          "clicksSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored clicks that day; null when the export's cell is blank."
          },
          "clicks": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "All clicks that day; null when the export's cell is blank."
          },
          "reactionsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic reactions that day, net of reactions withdrawn. LinkedIn counts a withdrawn reaction as organic even when it was given to sponsored content, so the figure is negative on a day more reactions were withdrawn than given. Null when the export's cell is blank."
          },
          "reactionsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored reactions that day; null when the export's cell is blank."
          },
          "reactions": {
            "type": "integer",
            "nullable": true,
            "description": "All reactions that day, net of the withdrawals the organic figure carries, so it can be negative. Null when the export's cell is blank."
          },
          "commentsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic comments that day, net of comments deleted. LinkedIn counts a deleted comment as organic even when it was made on sponsored content, so the figure is negative on a day more comments were deleted than made. Null when the export's cell is blank."
          },
          "commentsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored comments that day; null when the export's cell is blank."
          },
          "comments": {
            "type": "integer",
            "nullable": true,
            "description": "All comments that day, net of the deletions the organic figure carries, so it can be negative. Null when the export's cell is blank."
          },
          "repostsOrganic": {
            "type": "integer",
            "nullable": true,
            "description": "Organic reposts that day, net of reposts undone. LinkedIn counts an undone repost as organic even when it was of sponsored content, so the figure is negative on a day more reposts were undone than made. Null when the export's cell is blank."
          },
          "repostsSponsored": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored reposts that day; null when the export's cell is blank."
          },
          "reposts": {
            "type": "integer",
            "nullable": true,
            "description": "All reposts that day, net of the undone reposts the organic figure carries, so it can be negative. Null when the export's cell is blank."
          },
          "engagementRateOrganic": {
            "type": "number",
            "nullable": true,
            "description": "Organic engagement rate that day, as the export reports it: the day's net organic engagements over its impressions, so it is negative when those engagements are. Null when the export's cell is blank."
          },
          "engagementRateSponsored": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "description": "Sponsored engagement rate that day, as the export reports it; null when the export's cell is blank."
          },
          "engagementRate": {
            "type": "number",
            "nullable": true,
            "description": "Overall engagement rate that day, as the export reports it: negative when the day's net engagements are. Null when the export's cell is blank."
          },
          "sourceFile": {
            "type": "string",
            "description": "The export file the row was read from; empty when the row did not come from a file export."
          }
        }
      },
      "ContentMetricsPage": {
        "type": "object",
        "description": "One cursor page of daily content figures for a page.",
        "additionalProperties": false,
        "required": [
          "contentMetrics",
          "nextCursor",
          "latestReadingAt"
        ],
        "properties": {
          "contentMetrics": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "ContentMetrics",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Content Metrics Schema",
              "description": "Server-returned daily content figures for one page, as stored as an\nentry of the organization's `content-metrics` ledger; the ledger entry\ncarries the envelope and this construct names the value's shape.\nOne row is one page on one day, keyed by (organizationId, platform,\nsubject, readingDate): the day's impressions, clicks, reactions,\ncomments and reposts, each split organic / sponsored alongside its\ntotal, plus the engagement rates the source export reports. A figure\nexists only when the export carries its column (an export without a\nsponsored breakdown records no sponsored figures), and every figure is\nnullable: a blank cell is not a zero.\nReactions, comments and reposts are net of the ones withdrawn, deleted\nor undone that day, and LinkedIn counts each such reversal as organic,\neven for an engagement with sponsored content (its share-statistics\ndocumentation says so of likes). So the organic and total figures of\nthose three, and the organic and total engagement rates built from them,\ncan be negative. Impressions, unique impressions and clicks cannot be\ntaken back, and the sponsored figures count engagements only, so those\nare never negative.\nThe ledger keeps one entry per key, so a later import of the same day\nreplaces that day's row. The entry's `value` carries these fields in the\nstore's snake_case column names (`reading_date`); the typed read answers\nthem in the camelCase below.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "platform",
                "subject",
                "readingDate"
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
                  "description": "The platform the page belongs to (today only `linkedin` produces these exports).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 2
                },
                "subject": {
                  "type": "string",
                  "description": "The page the figures describe, named as the source export names it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject"
                  },
                  "x-order": 3
                },
                "readingDate": {
                  "type": "string",
                  "format": "date",
                  "description": "The day the figures describe, as an ISO calendar date.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reading_date"
                  },
                  "x-order": 4
                },
                "impressionsOrganic": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Organic impressions that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "impressions_organic"
                  },
                  "x-order": 5
                },
                "impressionsSponsored": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored impressions that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "impressions_sponsored"
                  },
                  "x-order": 6
                },
                "impressions": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "All impressions that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "impressions"
                  },
                  "x-order": 7
                },
                "uniqueImpressions": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Unique impressions that day (the export reports this figure for organic only); null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "unique_impressions"
                  },
                  "x-order": 8
                },
                "clicksOrganic": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Organic clicks that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "clicks_organic"
                  },
                  "x-order": 9
                },
                "clicksSponsored": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored clicks that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "clicks_sponsored"
                  },
                  "x-order": 10
                },
                "clicks": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "All clicks that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "clicks"
                  },
                  "x-order": 11
                },
                "reactionsOrganic": {
                  "type": "integer",
                  "nullable": true,
                  "description": "Organic reactions that day, net of reactions withdrawn. LinkedIn counts a withdrawn reaction as organic even when it was given to sponsored content, so the figure is negative on a day more reactions were withdrawn than given. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reactions_organic"
                  },
                  "x-order": 12
                },
                "reactionsSponsored": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored reactions that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reactions_sponsored"
                  },
                  "x-order": 13
                },
                "reactions": {
                  "type": "integer",
                  "nullable": true,
                  "description": "All reactions that day, net of the withdrawals the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reactions"
                  },
                  "x-order": 14
                },
                "commentsOrganic": {
                  "type": "integer",
                  "nullable": true,
                  "description": "Organic comments that day, net of comments deleted. LinkedIn counts a deleted comment as organic even when it was made on sponsored content, so the figure is negative on a day more comments were deleted than made. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "comments_organic"
                  },
                  "x-order": 15
                },
                "commentsSponsored": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored comments that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "comments_sponsored"
                  },
                  "x-order": 16
                },
                "comments": {
                  "type": "integer",
                  "nullable": true,
                  "description": "All comments that day, net of the deletions the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "comments"
                  },
                  "x-order": 17
                },
                "repostsOrganic": {
                  "type": "integer",
                  "nullable": true,
                  "description": "Organic reposts that day, net of reposts undone. LinkedIn counts an undone repost as organic even when it was of sponsored content, so the figure is negative on a day more reposts were undone than made. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reposts_organic"
                  },
                  "x-order": 18
                },
                "repostsSponsored": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored reposts that day; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reposts_sponsored"
                  },
                  "x-order": 19
                },
                "reposts": {
                  "type": "integer",
                  "nullable": true,
                  "description": "All reposts that day, net of the undone reposts the organic figure carries, so it can be negative. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reposts"
                  },
                  "x-order": 20
                },
                "engagementRateOrganic": {
                  "type": "number",
                  "nullable": true,
                  "description": "Organic engagement rate that day, as the export reports it: the day's net organic engagements over its impressions, so it is negative when those engagements are. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "engagement_rate_organic"
                  },
                  "x-order": 21
                },
                "engagementRateSponsored": {
                  "type": "number",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Sponsored engagement rate that day, as the export reports it; null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "engagement_rate_sponsored"
                  },
                  "x-order": 22
                },
                "engagementRate": {
                  "type": "number",
                  "nullable": true,
                  "description": "Overall engagement rate that day, as the export reports it: negative when the day's net engagements are. Null when the export's cell is blank.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "engagement_rate"
                  },
                  "x-order": 23
                },
                "sourceFile": {
                  "type": "string",
                  "description": "The export file the row was read from; empty when the row did not come from a file export.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source_file"
                  },
                  "x-order": 24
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
            "description": "When the newest row matching `subject` and `platform` was recorded, whatever the days and the cursor; null when there is none. Rows exist only when a computer imported the page's analytics export, so this says how fresh the figures are."
          }
        }
      }
    }
  }
};

export default ContentMetricsSchema;
