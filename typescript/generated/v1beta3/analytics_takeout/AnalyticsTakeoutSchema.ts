/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const AnalyticsTakeoutSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Analytics Take-out",
    "description": "Everything the organization's analytics history keeps, raw, one table at a\ntime. Never windowed by plan and on every plan. The read acts only in the\norganization of the session (X-Current-Orgid, then the selected\norganization). See docs/analytics-history-contract.md.\n",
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
    "/api/analytics/take-out": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Take out the analytics history",
        "operationId": "listAnalyticsTakeOut",
        "description": "Returns every row the organization keeps in one history table, raw and\nwhole, for taking the data away. It is never windowed: the plan's\n`BlowhornAnalyticsHistoryDays` does not apply and the answer carries no\n`historyWindow`, so a Free organization takes out the two years kept as\na Solo one does. `table` picks the table; the answer carries that\ntable's array and the others are absent. Rows come in the order of the\ntable's key, and `nextCursor` pages by that key (docs/http-api-design.md,\ncursor paging). `since` and `until` bound the table's dated column, both\ninclusive: `day` of `metricDaily`, `publishedAt` of `activities` (as UTC\ndays), `readingDate` of `activityReadings` and `periodStart` of\n`metricRollups`, which answers every revision. `metricSubjects` is not\ndated, and a range on it answers 400. Rows the platform lets be shown\nonly inside Blowhorn are left out: a `StorageLimit` whose `exportable`\nis false (a person's own LinkedIn figures from the API) names the\nplatform, subject kind and source, and the take-out returns none of\nthat subject's rows of `metricDaily`, `activities`, `activityReadings`\nand `metricRollups` read from that source. A rollup or an activity counts as read from a source when any row it is computed from carries it. The figure catalog is not\norganization data and is read with `listMetricDefinitions`. It is not an\nMCP tool. Authorization: View Ledger Entries (Workflow Management /\nLedgers) in the session organization.\n",
        "parameters": [
          {
            "name": "table",
            "in": "query",
            "required": true,
            "description": "The history table to take out.",
            "schema": {
              "type": "string",
              "enum": [
                "metricSubjects",
                "metricDaily",
                "activities",
                "activityReadings",
                "metricRollups"
              ]
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only rows on or after this day (inclusive), by the table's dated column.",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only rows on or before this day (inclusive), by the table's dated column.",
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
            "description": "A page of one table's rows",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Analytics Take-out Schema",
                  "description": "One page of the rows an organization keeps in one analytics history table,\nas stored. The array named by `table` is present and the others are absent.\nRead-only: nothing is stored under this construct.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "table",
                    "nextCursor"
                  ],
                  "properties": {
                    "table": {
                      "type": "string",
                      "enum": [
                        "metricSubjects",
                        "metricDaily",
                        "activities",
                        "activityReadings",
                        "metricRollups"
                      ],
                      "description": "The table the rows are from, as asked."
                    },
                    "metricSubjects": {
                      "type": "array",
                      "maxItems": 500,
                      "description": "The rows when `table` is `metricSubjects`.",
                      "items": {
                        "x-go-type": "metric_subjectv1beta3.MetricSubject",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_subject",
                          "name": "metric_subjectv1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Subject Schema",
                        "description": "Server-returned metric subject: a page or profile on one platform whose figures an organization\nkeeps. Stored in `metric_subjects`, keyed by (`organizationId`, `id`) and unique on\n(`organizationId`, `platform`, `kind`, `externalRef`). Every daily figure, activity and rollup belongs\nto one subject.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "platform",
                          "kind",
                          "externalRef",
                          "displayName",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Server-generated subject ID.",
                            "x-go-name": "ID",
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
                            "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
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
                          "platform": {
                            "x-go-type": "platformv1beta3.Platform",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/platform",
                              "name": "platformv1beta3"
                            },
                            "description": "The platform the subject is on.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 3,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Platform Schema",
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
                          },
                          "kind": {
                            "x-go-type": "metric_definitionv1beta3.MetricSubjectKind",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "Whether the subject is a page or a person's profile.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 4,
                            "type": "string",
                            "enum": [
                              "page",
                              "profile"
                            ],
                            "x-enum-varnames": [
                              "MetricSubjectKindPage",
                              "MetricSubjectKindProfile"
                            ]
                          },
                          "externalRef": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 512,
                            "description": "The platform's stable identifier of the subject (a page URN, a channel ID, a DID, a handle). Where only a name is known, as for readings taken from an export, that name.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "external_ref"
                            },
                            "x-order": 5
                          },
                          "profileId": {
                            "description": "The organization's posting profile this subject is measured for (`profiles.id`); omitted when none.",
                            "x-go-name": "ProfileID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "profile_id",
                              "json": "profileId,omitempty"
                            },
                            "x-order": 6,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "displayName": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "Name shown for the subject.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "display_name"
                            },
                            "x-order": 7
                          },
                          "createdAt": {
                            "description": "Timestamp of row creation.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of the last write to the row.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 9,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      }
                    },
                    "metricDaily": {
                      "type": "array",
                      "maxItems": 500,
                      "description": "The rows when `table` is `metricDaily`.",
                      "items": {
                        "x-go-type": "metric_dailyv1beta3.MetricDaily",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_daily",
                          "name": "metric_dailyv1beta3"
                        },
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
                            "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 1,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "subjectId": {
                            "description": "The measured subject (`metric_subjects.id`).",
                            "x-go-name": "SubjectID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_id"
                            },
                            "x-order": 2,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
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
                    "activities": {
                      "type": "array",
                      "maxItems": 500,
                      "description": "The rows when `table` is `activities`.",
                      "items": {
                        "x-go-type": "activityv1beta3.Activity",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/activity",
                          "name": "activityv1beta3"
                        },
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
                            "description": "Server-generated activity ID.",
                            "x-go-name": "ID",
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
                            "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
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
                          "subjectId": {
                            "description": "The measured subject (`metric_subjects.id`).",
                            "x-go-name": "SubjectID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_id"
                            },
                            "x-order": 3,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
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
                            "description": "The organization's content item that posted it (`content_items.id`); omitted for an activity made outside the queue.",
                            "x-go-name": "ContentItemID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "content_item_id",
                              "json": "contentItemId,omitempty"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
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
                            "description": "When the `title` was read from its source, the instant a `title` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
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
                    "activityReadings": {
                      "type": "array",
                      "maxItems": 500,
                      "description": "The rows when `table` is `activityReadings`.",
                      "items": {
                        "x-go-type": "activity_readingv1beta3.ActivityReading",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/activity_reading",
                          "name": "activity_readingv1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Activity Reading Schema",
                        "description": "An activity's running figures as read on one day. Stored in `activity_readings`, keyed by\n(`organizationId`, `activityId`, `readingDate`) and partitioned by month on `readingDate`. A second\nreading of the same day merges into the first: the later `readAt` wins a key both carry. The figures\nare cumulative, so readings of one activity are never summed. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "activityId",
                          "readingDate",
                          "values",
                          "source",
                          "readAt",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "organizationId": {
                            "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 1,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "activityId": {
                            "description": "The activity read (`activities.id`).",
                            "x-go-name": "ActivityID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "activity_id"
                            },
                            "x-order": 2,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "readingDate": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "The day the figures were true as of.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reading_date"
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
                          }
                        }
                      }
                    },
                    "metricRollups": {
                      "type": "array",
                      "maxItems": 500,
                      "description": "The rows when `table` is `metricRollups`, every revision.",
                      "items": {
                        "x-go-type": "metric_rollupv1beta3.MetricRollup",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_rollup",
                          "name": "metric_rollupv1beta3"
                        },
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
                            "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 1,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "subjectId": {
                            "description": "The measured subject (`metric_subjects.id`).",
                            "x-go-name": "SubjectID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_id"
                            },
                            "x-order": 2,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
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
      "table": {
        "name": "table",
        "in": "query",
        "required": true,
        "description": "The history table to take out.",
        "schema": {
          "type": "string",
          "enum": [
            "metricSubjects",
            "metricDaily",
            "activities",
            "activityReadings",
            "metricRollups"
          ]
        }
      },
      "since": {
        "name": "since",
        "in": "query",
        "required": false,
        "description": "Only rows on or after this day (inclusive), by the table's dated column.",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only rows on or before this day (inclusive), by the table's dated column.",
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
      "AnalyticsTakeOut": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Analytics Take-out Schema",
        "description": "One page of the rows an organization keeps in one analytics history table,\nas stored. The array named by `table` is present and the others are absent.\nRead-only: nothing is stored under this construct.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "table",
          "nextCursor"
        ],
        "properties": {
          "table": {
            "type": "string",
            "enum": [
              "metricSubjects",
              "metricDaily",
              "activities",
              "activityReadings",
              "metricRollups"
            ],
            "description": "The table the rows are from, as asked."
          },
          "metricSubjects": {
            "type": "array",
            "maxItems": 500,
            "description": "The rows when `table` is `metricSubjects`.",
            "items": {
              "x-go-type": "metric_subjectv1beta3.MetricSubject",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/metric_subject",
                "name": "metric_subjectv1beta3"
              },
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Subject Schema",
              "description": "Server-returned metric subject: a page or profile on one platform whose figures an organization\nkeeps. Stored in `metric_subjects`, keyed by (`organizationId`, `id`) and unique on\n(`organizationId`, `platform`, `kind`, `externalRef`). Every daily figure, activity and rollup belongs\nto one subject.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "platform",
                "kind",
                "externalRef",
                "displayName",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "description": "Server-generated subject ID.",
                  "x-go-name": "ID",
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
                  "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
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
                "platform": {
                  "x-go-type": "platformv1beta3.Platform",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/platform",
                    "name": "platformv1beta3"
                  },
                  "description": "The platform the subject is on.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 3,
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Platform Schema",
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
                },
                "kind": {
                  "x-go-type": "metric_definitionv1beta3.MetricSubjectKind",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "Whether the subject is a page or a person's profile.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 4,
                  "type": "string",
                  "enum": [
                    "page",
                    "profile"
                  ],
                  "x-enum-varnames": [
                    "MetricSubjectKindPage",
                    "MetricSubjectKindProfile"
                  ]
                },
                "externalRef": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The platform's stable identifier of the subject (a page URN, a channel ID, a DID, a handle). Where only a name is known, as for readings taken from an export, that name.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "external_ref"
                  },
                  "x-order": 5
                },
                "profileId": {
                  "description": "The organization's posting profile this subject is measured for (`profiles.id`); omitted when none.",
                  "x-go-name": "ProfileID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "profile_id",
                    "json": "profileId,omitempty"
                  },
                  "x-order": 6,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "displayName": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "Name shown for the subject.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "display_name"
                  },
                  "x-order": 7
                },
                "createdAt": {
                  "description": "Timestamp of row creation.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of the last write to the row.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 9,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          },
          "metricDaily": {
            "type": "array",
            "maxItems": 500,
            "description": "The rows when `table` is `metricDaily`.",
            "items": {
              "x-go-type": "metric_dailyv1beta3.MetricDaily",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/metric_daily",
                "name": "metric_dailyv1beta3"
              },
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
                  "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 1,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "subjectId": {
                  "description": "The measured subject (`metric_subjects.id`).",
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  },
                  "x-order": 2,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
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
          "activities": {
            "type": "array",
            "maxItems": 500,
            "description": "The rows when `table` is `activities`.",
            "items": {
              "x-go-type": "activityv1beta3.Activity",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/activity",
                "name": "activityv1beta3"
              },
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
                  "description": "Server-generated activity ID.",
                  "x-go-name": "ID",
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
                  "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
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
                "subjectId": {
                  "description": "The measured subject (`metric_subjects.id`).",
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  },
                  "x-order": 3,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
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
                  "description": "The organization's content item that posted it (`content_items.id`); omitted for an activity made outside the queue.",
                  "x-go-name": "ContentItemID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_item_id",
                    "json": "contentItemId,omitempty"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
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
                  "description": "When the `title` was read from its source, the instant a `title` storage limit compares. A write that carries an identical title still moves it; no other write does. Null only for a title stored before the field existed.",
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
          "activityReadings": {
            "type": "array",
            "maxItems": 500,
            "description": "The rows when `table` is `activityReadings`.",
            "items": {
              "x-go-type": "activity_readingv1beta3.ActivityReading",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/activity_reading",
                "name": "activity_readingv1beta3"
              },
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Activity Reading Schema",
              "description": "An activity's running figures as read on one day. Stored in `activity_readings`, keyed by\n(`organizationId`, `activityId`, `readingDate`) and partitioned by month on `readingDate`. A second\nreading of the same day merges into the first: the later `readAt` wins a key both carry. The figures\nare cumulative, so readings of one activity are never summed. `source` is that of the latest `readAt` written, except that a row any write of which came from a source with a storage limit for the subject's platform and kind keeps that source (the one with the shortest limit when several have one), so a later export or page read of the day never frees what a limited source set from its deletion or from the take-out. A write of another source to such a row only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`, so the limited figures are deleted at their own limit and the other source never overwrites them.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "activityId",
                "readingDate",
                "values",
                "source",
                "readAt",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "organizationId": {
                  "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 1,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "activityId": {
                  "description": "The activity read (`activities.id`).",
                  "x-go-name": "ActivityID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "activity_id"
                  },
                  "x-order": 2,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "readingDate": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "The day the figures were true as of.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reading_date"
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
                }
              }
            }
          },
          "metricRollups": {
            "type": "array",
            "maxItems": 500,
            "description": "The rows when `table` is `metricRollups`, every revision.",
            "items": {
              "x-go-type": "metric_rollupv1beta3.MetricRollup",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/metric_rollup",
                "name": "metric_rollupv1beta3"
              },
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
                  "description": "Owning organization, the first column of every key. Derived from the session, never client-settable.",
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 1,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "subjectId": {
                  "description": "The measured subject (`metric_subjects.id`).",
                  "x-go-name": "SubjectID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_id"
                  },
                  "x-order": 2,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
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

export default AnalyticsTakeoutSchema;
