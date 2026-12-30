/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MetricDailySchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Metric Daily",
    "description": "Each subject's figures for each day. The read acts only in the organization\nof the session (X-Current-Orgid, then the selected organization). See\ndocs/analytics-history-contract.md.\n",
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
    "/api/analytics/metric-daily": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List daily figures",
        "operationId": "listMetricDaily",
        "description": "Returns days in a range, ordered by (`subjectId`, `day`), the order of the\nkey. `platform` selects through the subject; no parameter reads inside\n`values`. Paging is by cursor (docs/http-api-design.md, cursor paging).\nAuthorization: View Ledger Entries (Workflow Management / Ledgers) in the\nsession organization.\nThe plan windows this read (docs/analytics-history-contract.md, \"The plan\nwindow\"): it answers no row dated before `historyWindow.earliestShown`,\nwhatever `since` asked for, and `historyWindow` says what happened.\n",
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
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only rows on or after this day (inclusive).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only rows on or before this day (inclusive).",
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
            "description": "A page of daily rows",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of daily rows.",
                  "additionalProperties": false,
                  "required": [
                    "metricDaily",
                    "nextCursor",
                    "historyWindow"
                  ],
                  "properties": {
                    "metricDaily": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "MetricDaily",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Daily Schema",
                        "description": "A subject's account figures and ranked top lists for one day. Stored in `metric_daily`, keyed by\n(`organizationId`, `subjectId`, `day`) and partitioned by month on `day`. A write merges by figure\nand by top list: the keys it carries are set and the others are kept. A write whose `readAt` is older\nthan the row's only adds keys the row lacks. `collector`, `readAt` and `runId` are those of the latest `readAt` written. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "subjectId",
                          "day",
                          "values",
                          "source",
                          "readAt",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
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
                            "x-order": 1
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
                            "x-order": 2
                          },
                          "day": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "The platform's reporting day the figures are of.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "day"
                            },
                            "x-order": 3
                          },
                          "values": {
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
                            "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "values"
                            },
                            "x-order": 4
                          },
                          "source": {
                            "x-go-type": "metric_definitionv1beta3.MetricSource",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How the figures were obtained.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source"
                            },
                            "x-order": 5,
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
                          "collector": {
                            "x-go-type": "metric_definitionv1beta3.MetricCollector",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "Where the collector ran.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "collector",
                              "json": "collector,omitempty"
                            },
                            "x-order": 6,
                            "type": "string",
                            "enum": [
                              "service",
                              "desktop"
                            ],
                            "x-enum-varnames": [
                              "MetricCollectorService",
                              "MetricCollectorDesktop"
                            ]
                          },
                          "readAt": {
                            "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "read_at"
                            },
                            "x-order": 7,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "runId": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                            "x-id-format": "external",
                            "x-go-name": "RunID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "run_id",
                              "json": "runId,omitempty"
                            },
                            "x-order": 8
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 9,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "topLists": {
                            "type": "object",
                            "maxProperties": 10,
                            "x-go-type-skip-optional-pointer": true,
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "additionalProperties": {
                              "type": "object",
                              "additionalProperties": false,
                              "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                              "required": [
                                "windowStart",
                                "windowEnd",
                                "entries"
                              ],
                              "properties": {
                                "windowStart": {
                                  "type": "string",
                                  "format": "date",
                                  "x-go-type": "core.Date",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/core",
                                    "name": "core"
                                  },
                                  "description": "The first day the list covers."
                                },
                                "windowEnd": {
                                  "type": "string",
                                  "format": "date",
                                  "x-go-type": "core.Date",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/core",
                                    "name": "core"
                                  },
                                  "description": "The last day the list covers."
                                },
                                "entries": {
                                  "type": "array",
                                  "maxItems": 10,
                                  "description": "The ranked entries, the largest `count` first; at most 10.",
                                  "items": {
                                    "x-go-type": "MetricTopListEntry",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "description": "One ranked entry of a top list.",
                                    "required": [
                                      "name",
                                      "count"
                                    ],
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "minLength": 1,
                                        "maxLength": 512,
                                        "description": "What is ranked, as the platform names it, such as a site or a path."
                                      },
                                      "count": {
                                        "type": "number",
                                        "format": "double",
                                        "minimum": 0,
                                        "description": "The entry's total over the window."
                                      },
                                      "uniqueCount": {
                                        "type": "number",
                                        "format": "double",
                                        "minimum": 0,
                                        "description": "The entry's distinct count over the window, omitted when the platform reports none."
                                      }
                                    }
                                  }
                                }
                              }
                            },
                            "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "top_lists",
                              "json": "topLists,omitempty"
                            },
                            "x-order": 11
                          },
                          "readWith": {
                            "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "read_with",
                              "json": "readWith,omitempty"
                            },
                            "x-order": 12,
                            "type": "string",
                            "enum": [
                              "app",
                              "personal_access_token"
                            ],
                            "x-enum-varnames": [
                              "MetricReadWithApp",
                              "MetricReadWithPersonalAccessToken"
                            ]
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
        "summary": "Write daily figures",
        "operationId": "upsertMetricDaily",
        "description": "Upserts each row by (`subjectId`, `day`), merging by figure and by top list:\na key the row carries is set, others are kept, and a row with an older `readAt`\nthan the stored one only adds keys the stored row lacks. A key the catalog does\nnot list for the subject's platform and kind, at scope `account`, answers 400,\nas does a `topLists` key that is not a `topList` figure or a `values` key that\nis not a `number` figure; a subject that is not the organization's answers 404. The\n400 names each refused key, the document it sat in and why. All rows are written or\nnone; a row named twice in one batch answers 400, as does a row whose\n`day` lies outside the provider's write window, which the capabilities\ndocument advertises as `analyticsWriteWindow`\n(docs/analytics-history-contract.md, \"The write window\"). A row may\ncarry `readWith` when the capabilities document's `contractVersion` is\n1.5 or a later minor of major 1; an earlier provider can refuse it with\n400 (docs/analytics-history-contract.md, \"Which credential read a day\").\nAuthorization:\na live member of the session organization, the rule of the ledger writes\nthese replace.\n",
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
                "description": "Days to write in one request.",
                "required": [
                  "metricDaily"
                ],
                "properties": {
                  "metricDaily": {
                    "type": "array",
                    "description": "The rows.",
                    "minItems": 1,
                    "maxItems": 500,
                    "items": {
                      "x-go-type": "MetricDailyPayload",
                      "type": "object",
                      "additionalProperties": false,
                      "description": "One subject's day to write, upserted by (`subjectId`, `day`).",
                      "required": [
                        "subjectId",
                        "day",
                        "values",
                        "source",
                        "readAt"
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
                        "day": {
                          "type": "string",
                          "format": "date",
                          "x-go-type": "core.Date",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "The platform's reporting day the figures are of.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "day"
                          }
                        },
                        "values": {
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
                          "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "values"
                          }
                        },
                        "topLists": {
                          "type": "object",
                          "maxProperties": 10,
                          "x-go-type-skip-optional-pointer": true,
                          "x-go-type": "core.Map",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "additionalProperties": {
                            "type": "object",
                            "additionalProperties": false,
                            "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                            "required": [
                              "windowStart",
                              "windowEnd",
                              "entries"
                            ],
                            "properties": {
                              "windowStart": {
                                "type": "string",
                                "format": "date",
                                "x-go-type": "core.Date",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "description": "The first day the list covers."
                              },
                              "windowEnd": {
                                "type": "string",
                                "format": "date",
                                "x-go-type": "core.Date",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "description": "The last day the list covers."
                              },
                              "entries": {
                                "type": "array",
                                "maxItems": 10,
                                "description": "The ranked entries, the largest `count` first; at most 10.",
                                "items": {
                                  "x-go-type": "MetricTopListEntry",
                                  "type": "object",
                                  "additionalProperties": false,
                                  "description": "One ranked entry of a top list.",
                                  "required": [
                                    "name",
                                    "count"
                                  ],
                                  "properties": {
                                    "name": {
                                      "type": "string",
                                      "minLength": 1,
                                      "maxLength": 512,
                                      "description": "What is ranked, as the platform names it, such as a site or a path."
                                    },
                                    "count": {
                                      "type": "number",
                                      "format": "double",
                                      "minimum": 0,
                                      "description": "The entry's total over the window."
                                    },
                                    "uniqueCount": {
                                      "type": "number",
                                      "format": "double",
                                      "minimum": 0,
                                      "description": "The entry's distinct count over the window, omitted when the platform reports none."
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "top_lists",
                            "json": "topLists,omitempty"
                          }
                        },
                        "source": {
                          "x-go-type": "metric_definitionv1beta3.MetricSource",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                            "name": "metric_definitionv1beta3"
                          },
                          "description": "How the figures were obtained.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "source"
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
                        "collector": {
                          "x-go-type": "metric_definitionv1beta3.MetricCollector",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                            "name": "metric_definitionv1beta3"
                          },
                          "description": "Where the collector ran.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "collector",
                            "json": "collector,omitempty"
                          },
                          "type": "string",
                          "enum": [
                            "service",
                            "desktop"
                          ],
                          "x-enum-varnames": [
                            "MetricCollectorService",
                            "MetricCollectorDesktop"
                          ]
                        },
                        "readAt": {
                          "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "read_at"
                          },
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "runId": {
                          "type": "string",
                          "maxLength": 255,
                          "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                          "x-id-format": "external",
                          "x-go-name": "RunID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "run_id",
                            "json": "runId,omitempty"
                          }
                        },
                        "readWith": {
                          "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                            "name": "metric_definitionv1beta3"
                          },
                          "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "read_with",
                            "json": "readWith,omitempty"
                          },
                          "type": "string",
                          "enum": [
                            "app",
                            "personal_access_token"
                          ],
                          "x-enum-varnames": [
                            "MetricReadWithApp",
                            "MetricReadWithPersonalAccessToken"
                          ]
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
            "description": "The stored rows",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The stored days.",
                  "required": [
                    "metricDaily"
                  ],
                  "properties": {
                    "metricDaily": {
                      "type": "array",
                      "description": "The rows.",
                      "minItems": 0,
                      "maxItems": 500,
                      "items": {
                        "x-go-type": "MetricDaily",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Daily Schema",
                        "description": "A subject's account figures and ranked top lists for one day. Stored in `metric_daily`, keyed by\n(`organizationId`, `subjectId`, `day`) and partitioned by month on `day`. A write merges by figure\nand by top list: the keys it carries are set and the others are kept. A write whose `readAt` is older\nthan the row's only adds keys the row lacks. `collector`, `readAt` and `runId` are those of the latest `readAt` written. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "subjectId",
                          "day",
                          "values",
                          "source",
                          "readAt",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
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
                            "x-order": 1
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
                            "x-order": 2
                          },
                          "day": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "The platform's reporting day the figures are of.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "day"
                            },
                            "x-order": 3
                          },
                          "values": {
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
                            "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "values"
                            },
                            "x-order": 4
                          },
                          "source": {
                            "x-go-type": "metric_definitionv1beta3.MetricSource",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How the figures were obtained.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source"
                            },
                            "x-order": 5,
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
                          "collector": {
                            "x-go-type": "metric_definitionv1beta3.MetricCollector",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "Where the collector ran.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "collector",
                              "json": "collector,omitempty"
                            },
                            "x-order": 6,
                            "type": "string",
                            "enum": [
                              "service",
                              "desktop"
                            ],
                            "x-enum-varnames": [
                              "MetricCollectorService",
                              "MetricCollectorDesktop"
                            ]
                          },
                          "readAt": {
                            "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "read_at"
                            },
                            "x-order": 7,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "runId": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                            "x-id-format": "external",
                            "x-go-name": "RunID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "run_id",
                              "json": "runId,omitempty"
                            },
                            "x-order": 8
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 9,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "topLists": {
                            "type": "object",
                            "maxProperties": 10,
                            "x-go-type-skip-optional-pointer": true,
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "additionalProperties": {
                              "type": "object",
                              "additionalProperties": false,
                              "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                              "required": [
                                "windowStart",
                                "windowEnd",
                                "entries"
                              ],
                              "properties": {
                                "windowStart": {
                                  "type": "string",
                                  "format": "date",
                                  "x-go-type": "core.Date",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/core",
                                    "name": "core"
                                  },
                                  "description": "The first day the list covers."
                                },
                                "windowEnd": {
                                  "type": "string",
                                  "format": "date",
                                  "x-go-type": "core.Date",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/core",
                                    "name": "core"
                                  },
                                  "description": "The last day the list covers."
                                },
                                "entries": {
                                  "type": "array",
                                  "maxItems": 10,
                                  "description": "The ranked entries, the largest `count` first; at most 10.",
                                  "items": {
                                    "x-go-type": "MetricTopListEntry",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "description": "One ranked entry of a top list.",
                                    "required": [
                                      "name",
                                      "count"
                                    ],
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "minLength": 1,
                                        "maxLength": 512,
                                        "description": "What is ranked, as the platform names it, such as a site or a path."
                                      },
                                      "count": {
                                        "type": "number",
                                        "format": "double",
                                        "minimum": 0,
                                        "description": "The entry's total over the window."
                                      },
                                      "uniqueCount": {
                                        "type": "number",
                                        "format": "double",
                                        "minimum": 0,
                                        "description": "The entry's distinct count over the window, omitted when the platform reports none."
                                      }
                                    }
                                  }
                                }
                              }
                            },
                            "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "top_lists",
                              "json": "topLists,omitempty"
                            },
                            "x-order": 11
                          },
                          "readWith": {
                            "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "read_with",
                              "json": "readWith,omitempty"
                            },
                            "x-order": 12,
                            "type": "string",
                            "enum": [
                              "app",
                              "personal_access_token"
                            ],
                            "x-enum-varnames": [
                              "MetricReadWithApp",
                              "MetricReadWithPersonalAccessToken"
                            ]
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
        "description": "Only rows on or after this day (inclusive).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only rows on or before this day (inclusive).",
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
      }
    },
    "schemas": {
      "MetricDaily": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Metric Daily Schema",
        "description": "A subject's account figures and ranked top lists for one day. Stored in `metric_daily`, keyed by\n(`organizationId`, `subjectId`, `day`) and partitioned by month on `day`. A write merges by figure\nand by top list: the keys it carries are set and the others are kept. A write whose `readAt` is older\nthan the row's only adds keys the row lacks. `collector`, `readAt` and `runId` are those of the latest `readAt` written. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "subjectId",
          "day",
          "values",
          "source",
          "readAt",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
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
            "x-order": 1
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
            "x-order": 2
          },
          "day": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "The platform's reporting day the figures are of.",
            "x-oapi-codegen-extra-tags": {
              "db": "day"
            },
            "x-order": 3
          },
          "values": {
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
            "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
            "x-oapi-codegen-extra-tags": {
              "db": "values"
            },
            "x-order": 4
          },
          "source": {
            "x-go-type": "metric_definitionv1beta3.MetricSource",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How the figures were obtained.",
            "x-oapi-codegen-extra-tags": {
              "db": "source"
            },
            "x-order": 5,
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
          "collector": {
            "x-go-type": "metric_definitionv1beta3.MetricCollector",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "Where the collector ran.",
            "x-oapi-codegen-extra-tags": {
              "db": "collector",
              "json": "collector,omitempty"
            },
            "x-order": 6,
            "type": "string",
            "enum": [
              "service",
              "desktop"
            ],
            "x-enum-varnames": [
              "MetricCollectorService",
              "MetricCollectorDesktop"
            ]
          },
          "readAt": {
            "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
            "x-oapi-codegen-extra-tags": {
              "db": "read_at"
            },
            "x-order": 7,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "runId": {
            "type": "string",
            "maxLength": 255,
            "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
            "x-id-format": "external",
            "x-go-name": "RunID",
            "x-oapi-codegen-extra-tags": {
              "db": "run_id",
              "json": "runId,omitempty"
            },
            "x-order": 8
          },
          "createdAt": {
            "description": "Timestamp of row creation.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 9,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of the last write to the row.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 10,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "topLists": {
            "type": "object",
            "maxProperties": 10,
            "x-go-type-skip-optional-pointer": true,
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "additionalProperties": {
              "type": "object",
              "additionalProperties": false,
              "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
              "required": [
                "windowStart",
                "windowEnd",
                "entries"
              ],
              "properties": {
                "windowStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The first day the list covers."
                },
                "windowEnd": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The last day the list covers."
                },
                "entries": {
                  "type": "array",
                  "maxItems": 10,
                  "description": "The ranked entries, the largest `count` first; at most 10.",
                  "items": {
                    "x-go-type": "MetricTopListEntry",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One ranked entry of a top list.",
                    "required": [
                      "name",
                      "count"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 512,
                        "description": "What is ranked, as the platform names it, such as a site or a path."
                      },
                      "count": {
                        "type": "number",
                        "format": "double",
                        "minimum": 0,
                        "description": "The entry's total over the window."
                      },
                      "uniqueCount": {
                        "type": "number",
                        "format": "double",
                        "minimum": 0,
                        "description": "The entry's distinct count over the window, omitted when the platform reports none."
                      }
                    }
                  }
                }
              }
            },
            "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
            "x-oapi-codegen-extra-tags": {
              "db": "top_lists",
              "json": "topLists,omitempty"
            },
            "x-order": 11
          },
          "readWith": {
            "x-go-type": "metric_definitionv1beta3.MetricReadWith",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
            "x-oapi-codegen-extra-tags": {
              "db": "read_with",
              "json": "readWith,omitempty"
            },
            "x-order": 12,
            "type": "string",
            "enum": [
              "app",
              "personal_access_token"
            ],
            "x-enum-varnames": [
              "MetricReadWithApp",
              "MetricReadWithPersonalAccessToken"
            ]
          }
        }
      },
      "MetricDailyPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "One subject's day to write, upserted by (`subjectId`, `day`).",
        "required": [
          "subjectId",
          "day",
          "values",
          "source",
          "readAt"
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
          "day": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "The platform's reporting day the figures are of.",
            "x-oapi-codegen-extra-tags": {
              "db": "day"
            }
          },
          "values": {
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
            "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
            "x-oapi-codegen-extra-tags": {
              "db": "values"
            }
          },
          "topLists": {
            "type": "object",
            "maxProperties": 10,
            "x-go-type-skip-optional-pointer": true,
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "additionalProperties": {
              "type": "object",
              "additionalProperties": false,
              "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
              "required": [
                "windowStart",
                "windowEnd",
                "entries"
              ],
              "properties": {
                "windowStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The first day the list covers."
                },
                "windowEnd": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The last day the list covers."
                },
                "entries": {
                  "type": "array",
                  "maxItems": 10,
                  "description": "The ranked entries, the largest `count` first; at most 10.",
                  "items": {
                    "x-go-type": "MetricTopListEntry",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One ranked entry of a top list.",
                    "required": [
                      "name",
                      "count"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 512,
                        "description": "What is ranked, as the platform names it, such as a site or a path."
                      },
                      "count": {
                        "type": "number",
                        "format": "double",
                        "minimum": 0,
                        "description": "The entry's total over the window."
                      },
                      "uniqueCount": {
                        "type": "number",
                        "format": "double",
                        "minimum": 0,
                        "description": "The entry's distinct count over the window, omitted when the platform reports none."
                      }
                    }
                  }
                }
              }
            },
            "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
            "x-oapi-codegen-extra-tags": {
              "db": "top_lists",
              "json": "topLists,omitempty"
            }
          },
          "source": {
            "x-go-type": "metric_definitionv1beta3.MetricSource",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How the figures were obtained.",
            "x-oapi-codegen-extra-tags": {
              "db": "source"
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
          "collector": {
            "x-go-type": "metric_definitionv1beta3.MetricCollector",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "Where the collector ran.",
            "x-oapi-codegen-extra-tags": {
              "db": "collector",
              "json": "collector,omitempty"
            },
            "type": "string",
            "enum": [
              "service",
              "desktop"
            ],
            "x-enum-varnames": [
              "MetricCollectorService",
              "MetricCollectorDesktop"
            ]
          },
          "readAt": {
            "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
            "x-oapi-codegen-extra-tags": {
              "db": "read_at"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "runId": {
            "type": "string",
            "maxLength": 255,
            "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
            "x-id-format": "external",
            "x-go-name": "RunID",
            "x-oapi-codegen-extra-tags": {
              "db": "run_id",
              "json": "runId,omitempty"
            }
          },
          "readWith": {
            "x-go-type": "metric_definitionv1beta3.MetricReadWith",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
            "x-oapi-codegen-extra-tags": {
              "db": "read_with",
              "json": "readWith,omitempty"
            },
            "type": "string",
            "enum": [
              "app",
              "personal_access_token"
            ],
            "x-enum-varnames": [
              "MetricReadWithApp",
              "MetricReadWithPersonalAccessToken"
            ]
          }
        }
      },
      "MetricDailyRowsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Days to write in one request.",
        "required": [
          "metricDaily"
        ],
        "properties": {
          "metricDaily": {
            "type": "array",
            "description": "The rows.",
            "minItems": 1,
            "maxItems": 500,
            "items": {
              "x-go-type": "MetricDailyPayload",
              "type": "object",
              "additionalProperties": false,
              "description": "One subject's day to write, upserted by (`subjectId`, `day`).",
              "required": [
                "subjectId",
                "day",
                "values",
                "source",
                "readAt"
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
                "day": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The platform's reporting day the figures are of.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "day"
                  }
                },
                "values": {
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
                  "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "values"
                  }
                },
                "topLists": {
                  "type": "object",
                  "maxProperties": 10,
                  "x-go-type-skip-optional-pointer": true,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "additionalProperties": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                    "required": [
                      "windowStart",
                      "windowEnd",
                      "entries"
                    ],
                    "properties": {
                      "windowStart": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The first day the list covers."
                      },
                      "windowEnd": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The last day the list covers."
                      },
                      "entries": {
                        "type": "array",
                        "maxItems": 10,
                        "description": "The ranked entries, the largest `count` first; at most 10.",
                        "items": {
                          "x-go-type": "MetricTopListEntry",
                          "type": "object",
                          "additionalProperties": false,
                          "description": "One ranked entry of a top list.",
                          "required": [
                            "name",
                            "count"
                          ],
                          "properties": {
                            "name": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 512,
                              "description": "What is ranked, as the platform names it, such as a site or a path."
                            },
                            "count": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's total over the window."
                            },
                            "uniqueCount": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's distinct count over the window, omitted when the platform reports none."
                            }
                          }
                        }
                      }
                    }
                  },
                  "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "top_lists",
                    "json": "topLists,omitempty"
                  }
                },
                "source": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the figures were obtained.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source"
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
                "collector": {
                  "x-go-type": "metric_definitionv1beta3.MetricCollector",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "Where the collector ran.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "collector",
                    "json": "collector,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "service",
                    "desktop"
                  ],
                  "x-enum-varnames": [
                    "MetricCollectorService",
                    "MetricCollectorDesktop"
                  ]
                },
                "readAt": {
                  "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_at"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "runId": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                  "x-id-format": "external",
                  "x-go-name": "RunID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "run_id",
                    "json": "runId,omitempty"
                  }
                },
                "readWith": {
                  "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_with",
                    "json": "readWith,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "app",
                    "personal_access_token"
                  ],
                  "x-enum-varnames": [
                    "MetricReadWithApp",
                    "MetricReadWithPersonalAccessToken"
                  ]
                }
              }
            }
          }
        }
      },
      "MetricDailyRows": {
        "type": "object",
        "additionalProperties": false,
        "description": "The stored days.",
        "required": [
          "metricDaily"
        ],
        "properties": {
          "metricDaily": {
            "type": "array",
            "description": "The rows.",
            "minItems": 0,
            "maxItems": 500,
            "items": {
              "x-go-type": "MetricDaily",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Daily Schema",
              "description": "A subject's account figures and ranked top lists for one day. Stored in `metric_daily`, keyed by\n(`organizationId`, `subjectId`, `day`) and partitioned by month on `day`. A write merges by figure\nand by top list: the keys it carries are set and the others are kept. A write whose `readAt` is older\nthan the row's only adds keys the row lacks. `collector`, `readAt` and `runId` are those of the latest `readAt` written. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "subjectId",
                "day",
                "values",
                "source",
                "readAt",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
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
                  "x-order": 1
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
                  "x-order": 2
                },
                "day": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The platform's reporting day the figures are of.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "day"
                  },
                  "x-order": 3
                },
                "values": {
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
                  "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "values"
                  },
                  "x-order": 4
                },
                "source": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the figures were obtained.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source"
                  },
                  "x-order": 5,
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
                "collector": {
                  "x-go-type": "metric_definitionv1beta3.MetricCollector",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "Where the collector ran.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "collector",
                    "json": "collector,omitempty"
                  },
                  "x-order": 6,
                  "type": "string",
                  "enum": [
                    "service",
                    "desktop"
                  ],
                  "x-enum-varnames": [
                    "MetricCollectorService",
                    "MetricCollectorDesktop"
                  ]
                },
                "readAt": {
                  "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_at"
                  },
                  "x-order": 7,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "runId": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                  "x-id-format": "external",
                  "x-go-name": "RunID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "run_id",
                    "json": "runId,omitempty"
                  },
                  "x-order": 8
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 9,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 10,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "topLists": {
                  "type": "object",
                  "maxProperties": 10,
                  "x-go-type-skip-optional-pointer": true,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "additionalProperties": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                    "required": [
                      "windowStart",
                      "windowEnd",
                      "entries"
                    ],
                    "properties": {
                      "windowStart": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The first day the list covers."
                      },
                      "windowEnd": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The last day the list covers."
                      },
                      "entries": {
                        "type": "array",
                        "maxItems": 10,
                        "description": "The ranked entries, the largest `count` first; at most 10.",
                        "items": {
                          "x-go-type": "MetricTopListEntry",
                          "type": "object",
                          "additionalProperties": false,
                          "description": "One ranked entry of a top list.",
                          "required": [
                            "name",
                            "count"
                          ],
                          "properties": {
                            "name": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 512,
                              "description": "What is ranked, as the platform names it, such as a site or a path."
                            },
                            "count": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's total over the window."
                            },
                            "uniqueCount": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's distinct count over the window, omitted when the platform reports none."
                            }
                          }
                        }
                      }
                    }
                  },
                  "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "top_lists",
                    "json": "topLists,omitempty"
                  },
                  "x-order": 11
                },
                "readWith": {
                  "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_with",
                    "json": "readWith,omitempty"
                  },
                  "x-order": 12,
                  "type": "string",
                  "enum": [
                    "app",
                    "personal_access_token"
                  ],
                  "x-enum-varnames": [
                    "MetricReadWithApp",
                    "MetricReadWithPersonalAccessToken"
                  ]
                }
              }
            }
          }
        }
      },
      "MetricDailyPage": {
        "type": "object",
        "description": "One cursor page of daily rows.",
        "additionalProperties": false,
        "required": [
          "metricDaily",
          "nextCursor",
          "historyWindow"
        ],
        "properties": {
          "metricDaily": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "MetricDaily",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Daily Schema",
              "description": "A subject's account figures and ranked top lists for one day. Stored in `metric_daily`, keyed by\n(`organizationId`, `subjectId`, `day`) and partitioned by month on `day`. A write merges by figure\nand by top list: the keys it carries are set and the others are kept. A write whose `readAt` is older\nthan the row's only adds keys the row lacks. `collector`, `readAt` and `runId` are those of the latest `readAt` written. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "subjectId",
                "day",
                "values",
                "source",
                "readAt",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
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
                  "x-order": 1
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
                  "x-order": 2
                },
                "day": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The platform's reporting day the figures are of.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "day"
                  },
                  "x-order": 3
                },
                "values": {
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
                  "description": "The figures, keyed by the catalog's `key` for the subject's platform and kind. A figure that was not reported is absent, never zero. `values` is a reserved word in SQL: quote the column.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "values"
                  },
                  "x-order": 4
                },
                "source": {
                  "x-go-type": "metric_definitionv1beta3.MetricSource",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the figures were obtained.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source"
                  },
                  "x-order": 5,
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
                "collector": {
                  "x-go-type": "metric_definitionv1beta3.MetricCollector",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "Where the collector ran.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "collector",
                    "json": "collector,omitempty"
                  },
                  "x-order": 6,
                  "type": "string",
                  "enum": [
                    "service",
                    "desktop"
                  ],
                  "x-enum-varnames": [
                    "MetricCollectorService",
                    "MetricCollectorDesktop"
                  ]
                },
                "readAt": {
                  "description": "When the figures were read from the platform or the export. Of two writes to one row, the later `readAt` wins a key both carry.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_at"
                  },
                  "x-order": 7,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "runId": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The collection run that wrote the row (the run record's `runId`); omitted when none.",
                  "x-id-format": "external",
                  "x-go-name": "RunID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "run_id",
                    "json": "runId,omitempty"
                  },
                  "x-order": 8
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 9,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 10,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "topLists": {
                  "type": "object",
                  "maxProperties": 10,
                  "x-go-type-skip-optional-pointer": true,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "additionalProperties": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "A platform's ranked list for a window, such as the sites that sent the most visitors. It is a window figure: it never adds across days or readings, and a write that carries a key replaces the whole list, subject to the row's `readAt` rule. See docs/analytics-history-contract.md.",
                    "required": [
                      "windowStart",
                      "windowEnd",
                      "entries"
                    ],
                    "properties": {
                      "windowStart": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The first day the list covers."
                      },
                      "windowEnd": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "The last day the list covers."
                      },
                      "entries": {
                        "type": "array",
                        "maxItems": 10,
                        "description": "The ranked entries, the largest `count` first; at most 10.",
                        "items": {
                          "x-go-type": "MetricTopListEntry",
                          "type": "object",
                          "additionalProperties": false,
                          "description": "One ranked entry of a top list.",
                          "required": [
                            "name",
                            "count"
                          ],
                          "properties": {
                            "name": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 512,
                              "description": "What is ranked, as the platform names it, such as a site or a path."
                            },
                            "count": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's total over the window."
                            },
                            "uniqueCount": {
                              "type": "number",
                              "format": "double",
                              "minimum": 0,
                              "description": "The entry's distinct count over the window, omitted when the platform reports none."
                            }
                          }
                        }
                      }
                    }
                  },
                  "description": "The day's ranked lists, keyed by the catalog's `key` of a `topList` figure. A list that was not reported is absent.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "top_lists",
                    "json": "topLists,omitempty"
                  },
                  "x-order": 11
                },
                "readWith": {
                  "x-go-type": "metric_definitionv1beta3.MetricReadWith",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "The kind of credential the row's latest read used; omitted when the subject's platform is read with one kind of credential. Never a token. Accepted and stored by a provider whose capabilities `contractVersion` is 1.5 or a later minor of major 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "read_with",
                    "json": "readWith,omitempty"
                  },
                  "x-order": 12,
                  "type": "string",
                  "enum": [
                    "app",
                    "personal_access_token"
                  ],
                  "x-enum-varnames": [
                    "MetricReadWithApp",
                    "MetricReadWithPersonalAccessToken"
                  ]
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

export default MetricDailySchema;
