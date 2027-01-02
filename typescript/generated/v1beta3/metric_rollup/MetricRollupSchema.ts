/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MetricRollupSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Metric Rollup",
    "description": "Stored figures for weeks, months, quarters, years and platform-reported\nwindows. The read acts only in the organization of the session\n(X-Current-Orgid, then the selected organization). See\ndocs/analytics-history-contract.md.\n",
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
    "/api/analytics/metric-rollups": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List stored rollups",
        "operationId": "listMetricRollups",
        "x-mcp": {
          "expose": true,
          "title": "List stored analytics rollups",
          "scope": "analytics:read",
          "description": "Read-only. Returns stored figures per subject for one `grain` (`week`, `month`, `quarter`, `year` or `window`), ordered by `subjectId`, `periodStart`, `origin` and `windowDays`. A `computed` row is the sum or level of the days, with `daysCovered` of `daysExpected` saying how complete it is; a `reported` row is the platform's own figure for a window and is never the sum of its days. Filter by `subjectId`, `platform`, `origin`, `since` and `until`. The plan's window applies: no period starting before `historyWindow.earliestShown` is returned, and `historyWindow` says how much more is kept. Send `nextCursor` back as `cursor`, with the same filters, until it is null."
        },
        "description": "Returns one grain's periods that start in a range, ordered by (`subjectId`,\n`periodStart`, `origin`, `windowDays`), with `revision` added only when\n`allRevisions` is true. Only the latest revision of each period unless\n`allRevisions` is true. Paging is by cursor (docs/http-api-design.md,\ncursor paging), and the cursor runs over the key without `revision`\nunless `allRevisions` is true, so a correction written between pages never\nreturns a period twice. Authorization:\nView Ledger Entries (Workflow Management / Ledgers) in the session\norganization.\nThe plan windows this read (docs/analytics-history-contract.md, \"The plan\nwindow\"): it answers no row dated before `historyWindow.earliestShown`,\nwhatever `since` asked for, and `historyWindow` says what happened.\n",
        "parameters": [
          {
            "name": "grain",
            "in": "query",
            "required": true,
            "description": "The length of period to return.",
            "schema": {
              "type": "string",
              "enum": [
                "week",
                "month",
                "quarter",
                "year",
                "window"
              ]
            }
          },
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
              "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first. `x-enumTitles` holds\nthe name each platform is written with for a reader.\n",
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
              "x-enumTitles": {
                "linkedin": "LinkedIn",
                "x": "X",
                "reddit": "Reddit",
                "hn": "Hacker News",
                "slack": "Slack",
                "bluesky": "Bluesky",
                "github": "GitHub",
                "blog": "Blog",
                "youtube": "YouTube",
                "tiktok": "TikTok",
                "instagram": "Instagram",
                "facebook": "Facebook",
                "whatsapp": "WhatsApp",
                "layer5": "Layer5",
                "meshery": "Meshery"
              },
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
            "name": "origin",
            "in": "query",
            "required": false,
            "description": "Only computed or only reported rows.",
            "schema": {
              "type": "string",
              "enum": [
                "computed",
                "reported"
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
            "name": "allRevisions",
            "in": "query",
            "required": false,
            "description": "Return every revision of each period, not only the latest.",
            "schema": {
              "type": "boolean",
              "default": false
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
            "description": "A page of rollups",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of rollups.",
                  "additionalProperties": false,
                  "required": [
                    "metricRollups",
                    "nextCursor",
                    "historyWindow"
                  ],
                  "properties": {
                    "metricRollups": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "MetricRollup",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Rollup Schema",
                        "description": "A subject's stored figures for a week, month, quarter or year, or for a window the platform\nreported. Stored in `metric_rollups`, keyed by (`organizationId`, `subjectId`, `grain`, `periodStart`,\n`origin`, `windowDays`, `revision`). A rollup is kept beside the daily rows and never replaces them.\nA `computed` row is derived from the days and is rewritten until `closedAt` is set; after that a\nchange is a new `revision`. A `reported` row is the platform's own figure, which nothing can\nrecompute.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "subjectId",
                          "grain",
                          "periodStart",
                          "origin",
                          "windowDays",
                          "revision",
                          "values",
                          "daysCovered",
                          "daysExpected",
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
                          "grain": {
                            "type": "string",
                            "enum": [
                              "week",
                              "month",
                              "quarter",
                              "year",
                              "window"
                            ],
                            "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "grain"
                            },
                            "x-order": 3
                          },
                          "periodStart": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "First day of the period.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "period_start"
                            },
                            "x-order": 4
                          },
                          "origin": {
                            "type": "string",
                            "enum": [
                              "computed",
                              "reported"
                            ],
                            "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "origin"
                            },
                            "x-order": 5
                          },
                          "windowDays": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days in the reported window; 0 unless `grain` is `window`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "window_days"
                            },
                            "x-order": 6
                          },
                          "revision": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "Revision of the row for its period, from 1.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "revision"
                            },
                            "x-order": 7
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
                            "x-order": 8
                          },
                          "daysCovered": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days of the period with collected figures.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "days_covered"
                            },
                            "x-order": 9
                          },
                          "daysExpected": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "Days the period has.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "days_expected"
                            },
                            "x-order": 10
                          },
                          "closedAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the period was closed; null while it can still change.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "closed_at"
                            },
                            "x-order": 11
                          },
                          "kernelVersion": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kernel_version",
                              "json": "kernelVersion,omitempty"
                            },
                            "x-order": 12
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 13,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 14,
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
        "summary": "Write rollups",
        "operationId": "upsertMetricRollups",
        "description": "Upserts each row by (`subjectId`, `grain`, `periodStart`, `origin`,\n`windowDays`, `revision`), replacing its figures. A write that changes a\nclosed revision answers 409; write the next revision. A key the catalog\ndoes not list for the subject's platform and kind, at scope `account`,\nanswers 400, as does a `topList` figure's key, since a rollup carries no\ntop lists; the 400 names each refused key. All rows are written or none; a\nrow named twice in one batch answers 400, as does a period that lies\nwholly outside the provider's write window, which the capabilities\ndocument advertises as `analyticsWriteWindow`\n(docs/analytics-history-contract.md, \"The write window\"). Authorization:\na live member of the session organization, the rule of the ledger writes\nthese replace.\n",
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
                "description": "Periods to write in one request.",
                "required": [
                  "metricRollups"
                ],
                "properties": {
                  "metricRollups": {
                    "type": "array",
                    "description": "The rows.",
                    "minItems": 1,
                    "maxItems": 500,
                    "items": {
                      "x-go-type": "MetricRollupPayload",
                      "type": "object",
                      "additionalProperties": false,
                      "description": "One stored period to write, upserted by (`subjectId`, `grain`, `periodStart`, `origin`, `windowDays`, `revision`).",
                      "required": [
                        "subjectId",
                        "grain",
                        "periodStart",
                        "origin",
                        "windowDays",
                        "revision",
                        "values",
                        "daysCovered",
                        "daysExpected"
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
                        "grain": {
                          "type": "string",
                          "enum": [
                            "week",
                            "month",
                            "quarter",
                            "year",
                            "window"
                          ],
                          "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "grain"
                          }
                        },
                        "periodStart": {
                          "type": "string",
                          "format": "date",
                          "x-go-type": "core.Date",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "First day of the period.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "period_start"
                          }
                        },
                        "origin": {
                          "type": "string",
                          "enum": [
                            "computed",
                            "reported"
                          ],
                          "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "origin"
                          }
                        },
                        "windowDays": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Days in the reported window; 0 unless `grain` is `window`.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "window_days"
                          }
                        },
                        "revision": {
                          "type": "integer",
                          "minimum": 1,
                          "description": "Revision of the row for its period, from 1.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "revision"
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
                        "daysCovered": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Days of the period with collected figures.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "days_covered"
                          }
                        },
                        "daysExpected": {
                          "type": "integer",
                          "minimum": 1,
                          "description": "Days the period has.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "days_expected"
                          }
                        },
                        "closedAt": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "description": "When the period was closed; null while it can still change.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "closed_at",
                            "json": "closedAt,omitempty"
                          }
                        },
                        "kernelVersion": {
                          "type": "string",
                          "maxLength": 64,
                          "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "kernel_version",
                            "json": "kernelVersion,omitempty"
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
            "description": "The stored rows",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The stored periods.",
                  "required": [
                    "metricRollups"
                  ],
                  "properties": {
                    "metricRollups": {
                      "type": "array",
                      "description": "The rows.",
                      "minItems": 0,
                      "maxItems": 500,
                      "items": {
                        "x-go-type": "MetricRollup",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Rollup Schema",
                        "description": "A subject's stored figures for a week, month, quarter or year, or for a window the platform\nreported. Stored in `metric_rollups`, keyed by (`organizationId`, `subjectId`, `grain`, `periodStart`,\n`origin`, `windowDays`, `revision`). A rollup is kept beside the daily rows and never replaces them.\nA `computed` row is derived from the days and is rewritten until `closedAt` is set; after that a\nchange is a new `revision`. A `reported` row is the platform's own figure, which nothing can\nrecompute.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "subjectId",
                          "grain",
                          "periodStart",
                          "origin",
                          "windowDays",
                          "revision",
                          "values",
                          "daysCovered",
                          "daysExpected",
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
                          "grain": {
                            "type": "string",
                            "enum": [
                              "week",
                              "month",
                              "quarter",
                              "year",
                              "window"
                            ],
                            "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "grain"
                            },
                            "x-order": 3
                          },
                          "periodStart": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "First day of the period.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "period_start"
                            },
                            "x-order": 4
                          },
                          "origin": {
                            "type": "string",
                            "enum": [
                              "computed",
                              "reported"
                            ],
                            "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "origin"
                            },
                            "x-order": 5
                          },
                          "windowDays": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days in the reported window; 0 unless `grain` is `window`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "window_days"
                            },
                            "x-order": 6
                          },
                          "revision": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "Revision of the row for its period, from 1.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "revision"
                            },
                            "x-order": 7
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
                            "x-order": 8
                          },
                          "daysCovered": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days of the period with collected figures.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "days_covered"
                            },
                            "x-order": 9
                          },
                          "daysExpected": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "Days the period has.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "days_expected"
                            },
                            "x-order": 10
                          },
                          "closedAt": {
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "When the period was closed; null while it can still change.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "closed_at"
                            },
                            "x-order": 11
                          },
                          "kernelVersion": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kernel_version",
                              "json": "kernelVersion,omitempty"
                            },
                            "x-order": 12
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 13,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 14,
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
            "description": "Conflict. A text body means the write changes a revision that is already closed; write the next revision. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid`. Nothing changes in either case.\n",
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
      },
      "PeriodClosed": {
        "description": "Conflict. A text body means the write changes a revision that is already closed; write the next revision. A JSON body whose `code` is `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid`. Nothing changes in either case.\n",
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
          "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first. `x-enumTitles` holds\nthe name each platform is written with for a reader.\n",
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
          "x-enumTitles": {
            "linkedin": "LinkedIn",
            "x": "X",
            "reddit": "Reddit",
            "hn": "Hacker News",
            "slack": "Slack",
            "bluesky": "Bluesky",
            "github": "GitHub",
            "blog": "Blog",
            "youtube": "YouTube",
            "tiktok": "TikTok",
            "instagram": "Instagram",
            "facebook": "Facebook",
            "whatsapp": "WhatsApp",
            "layer5": "Layer5",
            "meshery": "Meshery"
          },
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
      },
      "grain": {
        "name": "grain",
        "in": "query",
        "required": true,
        "description": "The length of period to return.",
        "schema": {
          "type": "string",
          "enum": [
            "week",
            "month",
            "quarter",
            "year",
            "window"
          ]
        }
      },
      "origin": {
        "name": "origin",
        "in": "query",
        "required": false,
        "description": "Only computed or only reported rows.",
        "schema": {
          "type": "string",
          "enum": [
            "computed",
            "reported"
          ]
        }
      },
      "allRevisions": {
        "name": "allRevisions",
        "in": "query",
        "required": false,
        "description": "Return every revision of each period, not only the latest.",
        "schema": {
          "type": "boolean",
          "default": false
        }
      }
    },
    "schemas": {
      "MetricRollup": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Metric Rollup Schema",
        "description": "A subject's stored figures for a week, month, quarter or year, or for a window the platform\nreported. Stored in `metric_rollups`, keyed by (`organizationId`, `subjectId`, `grain`, `periodStart`,\n`origin`, `windowDays`, `revision`). A rollup is kept beside the daily rows and never replaces them.\nA `computed` row is derived from the days and is rewritten until `closedAt` is set; after that a\nchange is a new `revision`. A `reported` row is the platform's own figure, which nothing can\nrecompute.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "subjectId",
          "grain",
          "periodStart",
          "origin",
          "windowDays",
          "revision",
          "values",
          "daysCovered",
          "daysExpected",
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
          "grain": {
            "type": "string",
            "enum": [
              "week",
              "month",
              "quarter",
              "year",
              "window"
            ],
            "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
            "x-oapi-codegen-extra-tags": {
              "db": "grain"
            },
            "x-order": 3
          },
          "periodStart": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "First day of the period.",
            "x-oapi-codegen-extra-tags": {
              "db": "period_start"
            },
            "x-order": 4
          },
          "origin": {
            "type": "string",
            "enum": [
              "computed",
              "reported"
            ],
            "description": "Whether the figures were computed from the daily rows or reported by the platform.",
            "x-oapi-codegen-extra-tags": {
              "db": "origin"
            },
            "x-order": 5
          },
          "windowDays": {
            "type": "integer",
            "minimum": 0,
            "description": "Days in the reported window; 0 unless `grain` is `window`.",
            "x-oapi-codegen-extra-tags": {
              "db": "window_days"
            },
            "x-order": 6
          },
          "revision": {
            "type": "integer",
            "minimum": 1,
            "description": "Revision of the row for its period, from 1.",
            "x-oapi-codegen-extra-tags": {
              "db": "revision"
            },
            "x-order": 7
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
            "x-order": 8
          },
          "daysCovered": {
            "type": "integer",
            "minimum": 0,
            "description": "Days of the period with collected figures.",
            "x-oapi-codegen-extra-tags": {
              "db": "days_covered"
            },
            "x-order": 9
          },
          "daysExpected": {
            "type": "integer",
            "minimum": 1,
            "description": "Days the period has.",
            "x-oapi-codegen-extra-tags": {
              "db": "days_expected"
            },
            "x-order": 10
          },
          "closedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the period was closed; null while it can still change.",
            "x-oapi-codegen-extra-tags": {
              "db": "closed_at"
            },
            "x-order": 11
          },
          "kernelVersion": {
            "type": "string",
            "maxLength": 64,
            "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
            "x-oapi-codegen-extra-tags": {
              "db": "kernel_version",
              "json": "kernelVersion,omitempty"
            },
            "x-order": 12
          },
          "createdAt": {
            "description": "Timestamp of row creation.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 13,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of the last write to the row.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 14,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "MetricRollupPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "One stored period to write, upserted by (`subjectId`, `grain`, `periodStart`, `origin`, `windowDays`, `revision`).",
        "required": [
          "subjectId",
          "grain",
          "periodStart",
          "origin",
          "windowDays",
          "revision",
          "values",
          "daysCovered",
          "daysExpected"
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
          "grain": {
            "type": "string",
            "enum": [
              "week",
              "month",
              "quarter",
              "year",
              "window"
            ],
            "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
            "x-oapi-codegen-extra-tags": {
              "db": "grain"
            }
          },
          "periodStart": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "First day of the period.",
            "x-oapi-codegen-extra-tags": {
              "db": "period_start"
            }
          },
          "origin": {
            "type": "string",
            "enum": [
              "computed",
              "reported"
            ],
            "description": "Whether the figures were computed from the daily rows or reported by the platform.",
            "x-oapi-codegen-extra-tags": {
              "db": "origin"
            }
          },
          "windowDays": {
            "type": "integer",
            "minimum": 0,
            "description": "Days in the reported window; 0 unless `grain` is `window`.",
            "x-oapi-codegen-extra-tags": {
              "db": "window_days"
            }
          },
          "revision": {
            "type": "integer",
            "minimum": 1,
            "description": "Revision of the row for its period, from 1.",
            "x-oapi-codegen-extra-tags": {
              "db": "revision"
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
          "daysCovered": {
            "type": "integer",
            "minimum": 0,
            "description": "Days of the period with collected figures.",
            "x-oapi-codegen-extra-tags": {
              "db": "days_covered"
            }
          },
          "daysExpected": {
            "type": "integer",
            "minimum": 1,
            "description": "Days the period has.",
            "x-oapi-codegen-extra-tags": {
              "db": "days_expected"
            }
          },
          "closedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "When the period was closed; null while it can still change.",
            "x-oapi-codegen-extra-tags": {
              "db": "closed_at",
              "json": "closedAt,omitempty"
            }
          },
          "kernelVersion": {
            "type": "string",
            "maxLength": 64,
            "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
            "x-oapi-codegen-extra-tags": {
              "db": "kernel_version",
              "json": "kernelVersion,omitempty"
            }
          }
        }
      },
      "MetricRollupsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Periods to write in one request.",
        "required": [
          "metricRollups"
        ],
        "properties": {
          "metricRollups": {
            "type": "array",
            "description": "The rows.",
            "minItems": 1,
            "maxItems": 500,
            "items": {
              "x-go-type": "MetricRollupPayload",
              "type": "object",
              "additionalProperties": false,
              "description": "One stored period to write, upserted by (`subjectId`, `grain`, `periodStart`, `origin`, `windowDays`, `revision`).",
              "required": [
                "subjectId",
                "grain",
                "periodStart",
                "origin",
                "windowDays",
                "revision",
                "values",
                "daysCovered",
                "daysExpected"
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
                "grain": {
                  "type": "string",
                  "enum": [
                    "week",
                    "month",
                    "quarter",
                    "year",
                    "window"
                  ],
                  "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "grain"
                  }
                },
                "periodStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "First day of the period.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "period_start"
                  }
                },
                "origin": {
                  "type": "string",
                  "enum": [
                    "computed",
                    "reported"
                  ],
                  "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "origin"
                  }
                },
                "windowDays": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days in the reported window; 0 unless `grain` is `window`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "window_days"
                  }
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Revision of the row for its period, from 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "revision"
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
                "daysCovered": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days of the period with collected figures.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_covered"
                  }
                },
                "daysExpected": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Days the period has.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_expected"
                  }
                },
                "closedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the period was closed; null while it can still change.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "closed_at",
                    "json": "closedAt,omitempty"
                  }
                },
                "kernelVersion": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kernel_version",
                    "json": "kernelVersion,omitempty"
                  }
                }
              }
            }
          }
        }
      },
      "MetricRollups": {
        "type": "object",
        "additionalProperties": false,
        "description": "The stored periods.",
        "required": [
          "metricRollups"
        ],
        "properties": {
          "metricRollups": {
            "type": "array",
            "description": "The rows.",
            "minItems": 0,
            "maxItems": 500,
            "items": {
              "x-go-type": "MetricRollup",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Rollup Schema",
              "description": "A subject's stored figures for a week, month, quarter or year, or for a window the platform\nreported. Stored in `metric_rollups`, keyed by (`organizationId`, `subjectId`, `grain`, `periodStart`,\n`origin`, `windowDays`, `revision`). A rollup is kept beside the daily rows and never replaces them.\nA `computed` row is derived from the days and is rewritten until `closedAt` is set; after that a\nchange is a new `revision`. A `reported` row is the platform's own figure, which nothing can\nrecompute.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "subjectId",
                "grain",
                "periodStart",
                "origin",
                "windowDays",
                "revision",
                "values",
                "daysCovered",
                "daysExpected",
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
                "grain": {
                  "type": "string",
                  "enum": [
                    "week",
                    "month",
                    "quarter",
                    "year",
                    "window"
                  ],
                  "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "grain"
                  },
                  "x-order": 3
                },
                "periodStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "First day of the period.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "period_start"
                  },
                  "x-order": 4
                },
                "origin": {
                  "type": "string",
                  "enum": [
                    "computed",
                    "reported"
                  ],
                  "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "origin"
                  },
                  "x-order": 5
                },
                "windowDays": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days in the reported window; 0 unless `grain` is `window`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "window_days"
                  },
                  "x-order": 6
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Revision of the row for its period, from 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "revision"
                  },
                  "x-order": 7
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
                  "x-order": 8
                },
                "daysCovered": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days of the period with collected figures.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_covered"
                  },
                  "x-order": 9
                },
                "daysExpected": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Days the period has.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_expected"
                  },
                  "x-order": 10
                },
                "closedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the period was closed; null while it can still change.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "closed_at"
                  },
                  "x-order": 11
                },
                "kernelVersion": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kernel_version",
                    "json": "kernelVersion,omitempty"
                  },
                  "x-order": 12
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 13,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 14,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "MetricRollupPage": {
        "type": "object",
        "description": "One cursor page of rollups.",
        "additionalProperties": false,
        "required": [
          "metricRollups",
          "nextCursor",
          "historyWindow"
        ],
        "properties": {
          "metricRollups": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "MetricRollup",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Rollup Schema",
              "description": "A subject's stored figures for a week, month, quarter or year, or for a window the platform\nreported. Stored in `metric_rollups`, keyed by (`organizationId`, `subjectId`, `grain`, `periodStart`,\n`origin`, `windowDays`, `revision`). A rollup is kept beside the daily rows and never replaces them.\nA `computed` row is derived from the days and is rewritten until `closedAt` is set; after that a\nchange is a new `revision`. A `reported` row is the platform's own figure, which nothing can\nrecompute.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "subjectId",
                "grain",
                "periodStart",
                "origin",
                "windowDays",
                "revision",
                "values",
                "daysCovered",
                "daysExpected",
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
                "grain": {
                  "type": "string",
                  "enum": [
                    "week",
                    "month",
                    "quarter",
                    "year",
                    "window"
                  ],
                  "description": "Length of the period. A week starts on Monday; quarters and years are calendar. `window` is a span of `windowDays` days that the platform reported.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "grain"
                  },
                  "x-order": 3
                },
                "periodStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "First day of the period.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "period_start"
                  },
                  "x-order": 4
                },
                "origin": {
                  "type": "string",
                  "enum": [
                    "computed",
                    "reported"
                  ],
                  "description": "Whether the figures were computed from the daily rows or reported by the platform.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "origin"
                  },
                  "x-order": 5
                },
                "windowDays": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days in the reported window; 0 unless `grain` is `window`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "window_days"
                  },
                  "x-order": 6
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Revision of the row for its period, from 1.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "revision"
                  },
                  "x-order": 7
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
                  "x-order": 8
                },
                "daysCovered": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days of the period with collected figures.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_covered"
                  },
                  "x-order": 9
                },
                "daysExpected": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Days the period has.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "days_expected"
                  },
                  "x-order": 10
                },
                "closedAt": {
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "When the period was closed; null while it can still change.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "closed_at"
                  },
                  "x-order": 11
                },
                "kernelVersion": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "Version of the arithmetic that computed the row; omitted on a reported row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kernel_version",
                    "json": "kernelVersion,omitempty"
                  },
                  "x-order": 12
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 13,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 14,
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

export default MetricRollupSchema;
