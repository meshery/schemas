/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const AnalyticsReportSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Analytics Report",
    "description": "The analytics report document and its read: the figures of one scope (a\nprofile or the workspace) over a run of stored months, quarters or years, as\nJSON, CSV or PDF. Every route is Cloud-only and acts only in the organization\nof the session (X-Current-Orgid, then the selected organization). See\ndocs/analytics-reports-contract.md.\n",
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
    "/api/analytics/reports": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Read an analytics report",
        "operationId": "getAnalyticsReport",
        "description": "Reads the stored periods of one scope into one report document and\nanswers it in the requested `format`: `json` (the default) is an\n`AnalyticsReport`, `csv` is its rows, one line per subject and period,\nand `pdf` is the formatted report. One request reads the stored periods\nand totals once, so the three formats of one request agree.\n\n`scope` is `workspace` (every subject of the organization) or `profile`\n(the subjects of the profile named by `profileId`, which is then\nrequired). The periods are the `grain` periods that start in `since` to\n`until`, both inclusive; a period a subject has no stored rollup for is\nabsent from its row. A row cites the latest stored `computed` revision of\nthe period and whether it is closed. A report never shows a period the\nplan window hides: no period starts before `historyWindow.earliestShown`.\n\nNeeds `BlowhornAnalyticsReports` above 0 on the organization's plan,\nelse 403 with `planRequirement`; `workspace` scope also needs\n`BlowhornAnalyticsRollup` above 0. A range of more than 40 periods, a\n`profileId` that names no profile of the organization, or a `profileId`\nwith `scope=workspace` answers 400. A `csv` answer that would be longer\nthan its `text/csv` `maxLength` also answers 400: ask for a shorter range,\none profile, or `json` or `pdf`. Authorization: View Ledger Entries\n(Workflow Management / Ledgers) in the session organization.\n",
        "parameters": [
          {
            "name": "grain",
            "in": "query",
            "required": true,
            "description": "Length of each period in the report.",
            "schema": {
              "type": "string",
              "enum": [
                "month",
                "quarter",
                "year"
              ]
            }
          },
          {
            "name": "scope",
            "in": "query",
            "required": true,
            "description": "`workspace` reports every subject of the organization; `profile` reports the subjects of one profile and needs `profileId`.",
            "schema": {
              "type": "string",
              "enum": [
                "profile",
                "workspace"
              ]
            }
          },
          {
            "name": "profileId",
            "in": "query",
            "required": false,
            "description": "The profile to report when `scope` is `profile`; refused with `scope=workspace`.",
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
            "required": true,
            "description": "Only periods starting on or after this day (inclusive).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": true,
            "description": "Only periods starting on or before this day (inclusive).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "format",
            "in": "query",
            "required": false,
            "description": "How the report is answered. Absent means `json`. The `Accept` header does not choose the format.",
            "schema": {
              "type": "string",
              "enum": [
                "json",
                "csv",
                "pdf"
              ],
              "default": "json"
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
            "description": "The report, in the requested format",
            "content": {
              "application/json": {
                "schema": {
                  "x-generate-db-helpers": true,
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Analytics Report Schema",
                  "description": "The analytics report document: the figures of one scope over a run of stored\nperiods, as one document that renders as JSON, CSV or PDF. It is built at\nrequest time from stored `metric_rollups` and is never stored by itself, so it\nhas no identity or timestamps of its own; a snapshot (`analytics_snapshot`)\nkeeps a frozen copy. Each row cites the stored period it was read from by its\n`revision` and whether that revision was closed, so a report stays\nreproducible. See docs/analytics-reports-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "grain",
                    "periodStart",
                    "periodEnd",
                    "scope",
                    "generatedAt",
                    "subjects",
                    "coverage",
                    "totals"
                  ],
                  "properties": {
                    "grain": {
                      "type": "string",
                      "enum": [
                        "month",
                        "quarter",
                        "year"
                      ],
                      "x-enum-varnames": [
                        "AnalyticsReportGrainMonth",
                        "AnalyticsReportGrainQuarter",
                        "AnalyticsReportGrainYear"
                      ],
                      "description": "Length of each period in the report. Calendar months, quarters and years; a week is not offered because a report is read by months and longer.",
                      "x-order": 1
                    },
                    "periodStart": {
                      "type": "string",
                      "format": "date",
                      "x-go-type": "core.Date",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "First day of the first period in the report.",
                      "x-order": 2
                    },
                    "periodEnd": {
                      "type": "string",
                      "format": "date",
                      "x-go-type": "core.Date",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Last day of the last period in the report.",
                      "x-order": 3
                    },
                    "scope": {
                      "description": "What the report covers: one profile, or the whole workspace.",
                      "x-order": 4,
                      "x-generate-db-helpers": true,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "kind"
                      ],
                      "properties": {
                        "kind": {
                          "type": "string",
                          "enum": [
                            "profile",
                            "workspace"
                          ],
                          "x-enum-varnames": [
                            "AnalyticsReportScopeKindProfile",
                            "AnalyticsReportScopeKindWorkspace"
                          ],
                          "description": "Whether the report covers one profile or the whole workspace."
                        },
                        "profileId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ProfileID"
                        },
                        "profileName": {
                          "type": "string",
                          "maxLength": 200,
                          "description": "The profile's name when the report was made; present when `kind` is `profile`."
                        }
                      }
                    },
                    "generatedAt": {
                      "description": "When the server read the stored periods into this document.",
                      "x-order": 5,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "subjects": {
                      "type": "array",
                      "maxItems": 200,
                      "description": "One row per subject of the scope that has a stored period in the range, ordered by `platform`, then `displayName`.",
                      "items": {
                        "x-go-type": "AnalyticsReportSubject",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One subject's row: the subject and each stored period of the range.",
                        "required": [
                          "subjectId",
                          "platform",
                          "kind",
                          "displayName",
                          "periods"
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
                            "x-go-name": "SubjectID"
                          },
                          "platform": {
                            "x-go-type": "platformv1beta3.Platform",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/platform",
                              "name": "platformv1beta3"
                            },
                            "description": "The platform of the subject.",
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
                          },
                          "kind": {
                            "x-go-type": "metric_definitionv1beta3.MetricSubjectKind",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "Whether the subject is a page or a profile.",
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
                          "displayName": {
                            "type": "string",
                            "maxLength": 200,
                            "description": "The subject's name when the report was made."
                          },
                          "periods": {
                            "type": "array",
                            "maxItems": 40,
                            "description": "The stored periods of the range for this subject, oldest first.",
                            "items": {
                              "x-go-type": "AnalyticsReportPeriod",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One stored period of one subject, cited by the revision it was read from.",
                              "required": [
                                "periodStart",
                                "revision",
                                "closed",
                                "daysCovered",
                                "daysExpected",
                                "values"
                              ],
                              "properties": {
                                "periodStart": {
                                  "type": "string",
                                  "format": "date",
                                  "x-go-type": "core.Date",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/core",
                                    "name": "core"
                                  },
                                  "description": "First day of the period."
                                },
                                "revision": {
                                  "type": "integer",
                                  "minimum": 1,
                                  "description": "The revision of the stored `computed` rollup this row was read from. A later revision of the period does not change a snapshot that cites this one."
                                },
                                "closed": {
                                  "type": "boolean",
                                  "description": "True when that revision was closed (its `closedAt` was set) when the report was made; false while it could still change."
                                },
                                "daysCovered": {
                                  "type": "integer",
                                  "minimum": 0,
                                  "description": "Days of the period with collected figures."
                                },
                                "daysExpected": {
                                  "type": "integer",
                                  "minimum": 1,
                                  "description": "Days the period has."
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
                                  "description": "The figures of the revision, keyed by the catalog's `key`. A figure that was not reported is absent, never zero."
                                }
                              }
                            }
                          },
                          "topActivities": {
                            "type": "array",
                            "maxItems": 10,
                            "description": "The subject's most active posts of the range, largest `value` first; empty when no post of the range carries a ranking figure. A post belongs to the range by the UTC day of its `publishedAt`, else the day it was stored, inside the plan's history window. Every post of one list is ranked by the same figure: of the figures `top_activity_ranking.json` in this construct lists for the subject's platform and kind, the one the most of those posts carry, the earlier listed one on a tie. A post without that figure is not ranked. Posts of equal `value` are ordered by `platformRef` in byte order. A snapshot share shows these and nothing of a post beyond them.",
                            "items": {
                              "x-go-type": "AnalyticsReportActivity",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One post in a subject's top activities.",
                              "required": [
                                "platformRef",
                                "key",
                                "value"
                              ],
                              "properties": {
                                "platformRef": {
                                  "type": "string",
                                  "maxLength": 512,
                                  "description": "The post's identifier on its platform (`activity.platformRef`)."
                                },
                                "title": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "The post's title or first line, when the platform gives one."
                                },
                                "link": {
                                  "type": "string",
                                  "maxLength": 2048,
                                  "description": "The post's public link, when it has one."
                                },
                                "key": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 64,
                                  "description": "The catalog `activity` key the post is ranked by, the same for every post of the subject's list."
                                },
                                "value": {
                                  "type": "number",
                                  "format": "double",
                                  "minimum": 0,
                                  "maximum": 1000000000000000,
                                  "description": "The post's latest value of `key`."
                                }
                              }
                            }
                          }
                        }
                      },
                      "x-order": 6
                    },
                    "coverage": {
                      "description": "How much of the requested range the stored periods cover.",
                      "x-order": 7,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "subjects",
                        "periods",
                        "periodsClosed",
                        "periodsOpen",
                        "daysCovered",
                        "daysExpected"
                      ],
                      "properties": {
                        "subjects": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Subjects with at least one stored period in the report."
                        },
                        "periods": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Stored subject periods in the report."
                        },
                        "periodsClosed": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Of `periods`, those whose cited revision was closed."
                        },
                        "periodsOpen": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Of `periods`, those whose cited revision was still open."
                        },
                        "daysCovered": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Days with collected figures, summed over every subject period."
                        },
                        "daysExpected": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Days the periods have, summed over every subject period."
                        }
                      }
                    },
                    "totals": {
                      "type": "array",
                      "maxItems": 40,
                      "description": "One row per period, summed across `subjects` by the same rules as `listMetricTotals`: figures that add are in `values`, and the keys of figures that cannot add are in `unaddable`, never summed.",
                      "items": {
                        "x-go-type": "metric_totalv1beta3.MetricTotal",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_total",
                          "name": "metric_totalv1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Total Schema",
                        "description": "One period's figures summed across the organization's subjects from their\nstored `computed` rollups. It is read from rollups at request time and is\nnever stored, so it has no identity or timestamps of its own.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "grain",
                          "periodStart",
                          "subjects",
                          "values",
                          "unaddable",
                          "daysCovered",
                          "daysExpected",
                          "closed"
                        ],
                        "properties": {
                          "grain": {
                            "type": "string",
                            "enum": [
                              "week",
                              "month",
                              "quarter",
                              "year"
                            ],
                            "description": "Length of the period. A week starts on Monday; quarters and years are calendar."
                          },
                          "periodStart": {
                            "type": "string",
                            "format": "date",
                            "x-go-type": "core.Date",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "description": "First day of the period."
                          },
                          "subjects": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Subjects that have a `computed` rollup for the period and so contributed to the row."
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
                            "description": "The figures that add, keyed by the catalog's `key`, each summed over the subjects that reported it. A figure no subject reported is absent, never zero."
                          },
                          "unaddable": {
                            "type": "array",
                            "maxItems": 100,
                            "description": "Catalog keys of kind `window` that contributing rollups carry and the sum leaves out, because a distinct count, a rate or a platform-measured total is not the sum of its parts. Empty when none was left out.",
                            "items": {
                              "type": "string",
                              "maxLength": 64
                            }
                          },
                          "daysCovered": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days with collected figures, summed over the contributing subjects."
                          },
                          "daysExpected": {
                            "type": "integer",
                            "minimum": 0,
                            "description": "Days the period has, summed over the contributing subjects; 0 when no subject contributed."
                          },
                          "closed": {
                            "type": "boolean",
                            "description": "True when every contributing rollup revision is closed; false while any is open. A closed rollup can still receive a new revision, so a closed total can change."
                          }
                        }
                      },
                      "x-order": 8
                    },
                    "historyWindow": {
                      "x-go-type": "metric_definitionv1beta3.HistoryWindow",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                        "name": "metric_definitionv1beta3"
                      },
                      "description": "What the plan let this report show; no period starting before `historyWindow.earliestShown` is in it. Omitted in a snapshot, which keeps what it froze whatever the plan has since become.",
                      "x-order": 9,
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
                    }
                  }
                }
              },
              "text/csv": {
                "schema": {
                  "type": "string",
                  "maxLength": 4194304,
                  "description": "One header line, then one line per subject and period: `platform`, `displayName`, `periodStart`, `revision`, `closed`, `daysCovered`, `daysExpected`, then one column per figure key present in the report, sorted by key. A figure a period lacks is an empty cell, never 0."
                }
              },
              "application/pdf": {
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
      "grain": {
        "name": "grain",
        "in": "query",
        "required": true,
        "description": "Length of each period in the report.",
        "schema": {
          "type": "string",
          "enum": [
            "month",
            "quarter",
            "year"
          ]
        }
      },
      "scope": {
        "name": "scope",
        "in": "query",
        "required": true,
        "description": "`workspace` reports every subject of the organization; `profile` reports the subjects of one profile and needs `profileId`.",
        "schema": {
          "type": "string",
          "enum": [
            "profile",
            "workspace"
          ]
        }
      },
      "profileId": {
        "name": "profileId",
        "in": "query",
        "required": false,
        "description": "The profile to report when `scope` is `profile`; refused with `scope=workspace`.",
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
      "since": {
        "name": "since",
        "in": "query",
        "required": true,
        "description": "Only periods starting on or after this day (inclusive).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": true,
        "description": "Only periods starting on or before this day (inclusive).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "format": {
        "name": "format",
        "in": "query",
        "required": false,
        "description": "How the report is answered. Absent means `json`. The `Accept` header does not choose the format.",
        "schema": {
          "type": "string",
          "enum": [
            "json",
            "csv",
            "pdf"
          ],
          "default": "json"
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
      "AnalyticsReport": {
        "x-generate-db-helpers": true,
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Analytics Report Schema",
        "description": "The analytics report document: the figures of one scope over a run of stored\nperiods, as one document that renders as JSON, CSV or PDF. It is built at\nrequest time from stored `metric_rollups` and is never stored by itself, so it\nhas no identity or timestamps of its own; a snapshot (`analytics_snapshot`)\nkeeps a frozen copy. Each row cites the stored period it was read from by its\n`revision` and whether that revision was closed, so a report stays\nreproducible. See docs/analytics-reports-contract.md.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "grain",
          "periodStart",
          "periodEnd",
          "scope",
          "generatedAt",
          "subjects",
          "coverage",
          "totals"
        ],
        "properties": {
          "grain": {
            "type": "string",
            "enum": [
              "month",
              "quarter",
              "year"
            ],
            "x-enum-varnames": [
              "AnalyticsReportGrainMonth",
              "AnalyticsReportGrainQuarter",
              "AnalyticsReportGrainYear"
            ],
            "description": "Length of each period in the report. Calendar months, quarters and years; a week is not offered because a report is read by months and longer.",
            "x-order": 1
          },
          "periodStart": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "First day of the first period in the report.",
            "x-order": 2
          },
          "periodEnd": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Last day of the last period in the report.",
            "x-order": 3
          },
          "scope": {
            "description": "What the report covers: one profile, or the whole workspace.",
            "x-order": 4,
            "x-generate-db-helpers": true,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "kind"
            ],
            "properties": {
              "kind": {
                "type": "string",
                "enum": [
                  "profile",
                  "workspace"
                ],
                "x-enum-varnames": [
                  "AnalyticsReportScopeKindProfile",
                  "AnalyticsReportScopeKindWorkspace"
                ],
                "description": "Whether the report covers one profile or the whole workspace."
              },
              "profileId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ProfileID"
              },
              "profileName": {
                "type": "string",
                "maxLength": 200,
                "description": "The profile's name when the report was made; present when `kind` is `profile`."
              }
            }
          },
          "generatedAt": {
            "description": "When the server read the stored periods into this document.",
            "x-order": 5,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "subjects": {
            "type": "array",
            "maxItems": 200,
            "description": "One row per subject of the scope that has a stored period in the range, ordered by `platform`, then `displayName`.",
            "items": {
              "x-go-type": "AnalyticsReportSubject",
              "type": "object",
              "additionalProperties": false,
              "description": "One subject's row: the subject and each stored period of the range.",
              "required": [
                "subjectId",
                "platform",
                "kind",
                "displayName",
                "periods"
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
                  "x-go-name": "SubjectID"
                },
                "platform": {
                  "x-go-type": "platformv1beta3.Platform",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/platform",
                    "name": "platformv1beta3"
                  },
                  "description": "The platform of the subject.",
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
                },
                "kind": {
                  "x-go-type": "metric_definitionv1beta3.MetricSubjectKind",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "Whether the subject is a page or a profile.",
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
                "displayName": {
                  "type": "string",
                  "maxLength": 200,
                  "description": "The subject's name when the report was made."
                },
                "periods": {
                  "type": "array",
                  "maxItems": 40,
                  "description": "The stored periods of the range for this subject, oldest first.",
                  "items": {
                    "x-go-type": "AnalyticsReportPeriod",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One stored period of one subject, cited by the revision it was read from.",
                    "required": [
                      "periodStart",
                      "revision",
                      "closed",
                      "daysCovered",
                      "daysExpected",
                      "values"
                    ],
                    "properties": {
                      "periodStart": {
                        "type": "string",
                        "format": "date",
                        "x-go-type": "core.Date",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/core",
                          "name": "core"
                        },
                        "description": "First day of the period."
                      },
                      "revision": {
                        "type": "integer",
                        "minimum": 1,
                        "description": "The revision of the stored `computed` rollup this row was read from. A later revision of the period does not change a snapshot that cites this one."
                      },
                      "closed": {
                        "type": "boolean",
                        "description": "True when that revision was closed (its `closedAt` was set) when the report was made; false while it could still change."
                      },
                      "daysCovered": {
                        "type": "integer",
                        "minimum": 0,
                        "description": "Days of the period with collected figures."
                      },
                      "daysExpected": {
                        "type": "integer",
                        "minimum": 1,
                        "description": "Days the period has."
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
                        "description": "The figures of the revision, keyed by the catalog's `key`. A figure that was not reported is absent, never zero."
                      }
                    }
                  }
                },
                "topActivities": {
                  "type": "array",
                  "maxItems": 10,
                  "description": "The subject's most active posts of the range, largest `value` first; empty when no post of the range carries a ranking figure. A post belongs to the range by the UTC day of its `publishedAt`, else the day it was stored, inside the plan's history window. Every post of one list is ranked by the same figure: of the figures `top_activity_ranking.json` in this construct lists for the subject's platform and kind, the one the most of those posts carry, the earlier listed one on a tie. A post without that figure is not ranked. Posts of equal `value` are ordered by `platformRef` in byte order. A snapshot share shows these and nothing of a post beyond them.",
                  "items": {
                    "x-go-type": "AnalyticsReportActivity",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One post in a subject's top activities.",
                    "required": [
                      "platformRef",
                      "key",
                      "value"
                    ],
                    "properties": {
                      "platformRef": {
                        "type": "string",
                        "maxLength": 512,
                        "description": "The post's identifier on its platform (`activity.platformRef`)."
                      },
                      "title": {
                        "type": "string",
                        "maxLength": 500,
                        "description": "The post's title or first line, when the platform gives one."
                      },
                      "link": {
                        "type": "string",
                        "maxLength": 2048,
                        "description": "The post's public link, when it has one."
                      },
                      "key": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 64,
                        "description": "The catalog `activity` key the post is ranked by, the same for every post of the subject's list."
                      },
                      "value": {
                        "type": "number",
                        "format": "double",
                        "minimum": 0,
                        "maximum": 1000000000000000,
                        "description": "The post's latest value of `key`."
                      }
                    }
                  }
                }
              }
            },
            "x-order": 6
          },
          "coverage": {
            "description": "How much of the requested range the stored periods cover.",
            "x-order": 7,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "subjects",
              "periods",
              "periodsClosed",
              "periodsOpen",
              "daysCovered",
              "daysExpected"
            ],
            "properties": {
              "subjects": {
                "type": "integer",
                "minimum": 0,
                "description": "Subjects with at least one stored period in the report."
              },
              "periods": {
                "type": "integer",
                "minimum": 0,
                "description": "Stored subject periods in the report."
              },
              "periodsClosed": {
                "type": "integer",
                "minimum": 0,
                "description": "Of `periods`, those whose cited revision was closed."
              },
              "periodsOpen": {
                "type": "integer",
                "minimum": 0,
                "description": "Of `periods`, those whose cited revision was still open."
              },
              "daysCovered": {
                "type": "integer",
                "minimum": 0,
                "description": "Days with collected figures, summed over every subject period."
              },
              "daysExpected": {
                "type": "integer",
                "minimum": 0,
                "description": "Days the periods have, summed over every subject period."
              }
            }
          },
          "totals": {
            "type": "array",
            "maxItems": 40,
            "description": "One row per period, summed across `subjects` by the same rules as `listMetricTotals`: figures that add are in `values`, and the keys of figures that cannot add are in `unaddable`, never summed.",
            "items": {
              "x-go-type": "metric_totalv1beta3.MetricTotal",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/metric_total",
                "name": "metric_totalv1beta3"
              },
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Total Schema",
              "description": "One period's figures summed across the organization's subjects from their\nstored `computed` rollups. It is read from rollups at request time and is\nnever stored, so it has no identity or timestamps of its own.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "grain",
                "periodStart",
                "subjects",
                "values",
                "unaddable",
                "daysCovered",
                "daysExpected",
                "closed"
              ],
              "properties": {
                "grain": {
                  "type": "string",
                  "enum": [
                    "week",
                    "month",
                    "quarter",
                    "year"
                  ],
                  "description": "Length of the period. A week starts on Monday; quarters and years are calendar."
                },
                "periodStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "First day of the period."
                },
                "subjects": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Subjects that have a `computed` rollup for the period and so contributed to the row."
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
                  "description": "The figures that add, keyed by the catalog's `key`, each summed over the subjects that reported it. A figure no subject reported is absent, never zero."
                },
                "unaddable": {
                  "type": "array",
                  "maxItems": 100,
                  "description": "Catalog keys of kind `window` that contributing rollups carry and the sum leaves out, because a distinct count, a rate or a platform-measured total is not the sum of its parts. Empty when none was left out.",
                  "items": {
                    "type": "string",
                    "maxLength": 64
                  }
                },
                "daysCovered": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days with collected figures, summed over the contributing subjects."
                },
                "daysExpected": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days the period has, summed over the contributing subjects; 0 when no subject contributed."
                },
                "closed": {
                  "type": "boolean",
                  "description": "True when every contributing rollup revision is closed; false while any is open. A closed rollup can still receive a new revision, so a closed total can change."
                }
              }
            },
            "x-order": 8
          },
          "historyWindow": {
            "x-go-type": "metric_definitionv1beta3.HistoryWindow",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "What the plan let this report show; no period starting before `historyWindow.earliestShown` is in it. Omitted in a snapshot, which keeps what it froze whatever the plan has since become.",
            "x-order": 9,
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
          }
        }
      },
      "AnalyticsReportScope": {
        "x-generate-db-helpers": true,
        "type": "object",
        "additionalProperties": false,
        "description": "What a report covers. A `profile` scope names the profile; a `workspace` scope is every subject of the organization and names none.",
        "required": [
          "kind"
        ],
        "properties": {
          "kind": {
            "type": "string",
            "enum": [
              "profile",
              "workspace"
            ],
            "x-enum-varnames": [
              "AnalyticsReportScopeKindProfile",
              "AnalyticsReportScopeKindWorkspace"
            ],
            "description": "Whether the report covers one profile or the whole workspace."
          },
          "profileId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ProfileID"
          },
          "profileName": {
            "type": "string",
            "maxLength": 200,
            "description": "The profile's name when the report was made; present when `kind` is `profile`."
          }
        }
      },
      "AnalyticsReportSubject": {
        "type": "object",
        "additionalProperties": false,
        "description": "One subject's row: the subject and each stored period of the range.",
        "required": [
          "subjectId",
          "platform",
          "kind",
          "displayName",
          "periods"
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
            "x-go-name": "SubjectID"
          },
          "platform": {
            "x-go-type": "platformv1beta3.Platform",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/platform",
              "name": "platformv1beta3"
            },
            "description": "The platform of the subject.",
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
          },
          "kind": {
            "x-go-type": "metric_definitionv1beta3.MetricSubjectKind",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "Whether the subject is a page or a profile.",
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
          "displayName": {
            "type": "string",
            "maxLength": 200,
            "description": "The subject's name when the report was made."
          },
          "periods": {
            "type": "array",
            "maxItems": 40,
            "description": "The stored periods of the range for this subject, oldest first.",
            "items": {
              "x-go-type": "AnalyticsReportPeriod",
              "type": "object",
              "additionalProperties": false,
              "description": "One stored period of one subject, cited by the revision it was read from.",
              "required": [
                "periodStart",
                "revision",
                "closed",
                "daysCovered",
                "daysExpected",
                "values"
              ],
              "properties": {
                "periodStart": {
                  "type": "string",
                  "format": "date",
                  "x-go-type": "core.Date",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "description": "First day of the period."
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "The revision of the stored `computed` rollup this row was read from. A later revision of the period does not change a snapshot that cites this one."
                },
                "closed": {
                  "type": "boolean",
                  "description": "True when that revision was closed (its `closedAt` was set) when the report was made; false while it could still change."
                },
                "daysCovered": {
                  "type": "integer",
                  "minimum": 0,
                  "description": "Days of the period with collected figures."
                },
                "daysExpected": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Days the period has."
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
                  "description": "The figures of the revision, keyed by the catalog's `key`. A figure that was not reported is absent, never zero."
                }
              }
            }
          },
          "topActivities": {
            "type": "array",
            "maxItems": 10,
            "description": "The subject's most active posts of the range, largest `value` first; empty when no post of the range carries a ranking figure. A post belongs to the range by the UTC day of its `publishedAt`, else the day it was stored, inside the plan's history window. Every post of one list is ranked by the same figure: of the figures `top_activity_ranking.json` in this construct lists for the subject's platform and kind, the one the most of those posts carry, the earlier listed one on a tie. A post without that figure is not ranked. Posts of equal `value` are ordered by `platformRef` in byte order. A snapshot share shows these and nothing of a post beyond them.",
            "items": {
              "x-go-type": "AnalyticsReportActivity",
              "type": "object",
              "additionalProperties": false,
              "description": "One post in a subject's top activities.",
              "required": [
                "platformRef",
                "key",
                "value"
              ],
              "properties": {
                "platformRef": {
                  "type": "string",
                  "maxLength": 512,
                  "description": "The post's identifier on its platform (`activity.platformRef`)."
                },
                "title": {
                  "type": "string",
                  "maxLength": 500,
                  "description": "The post's title or first line, when the platform gives one."
                },
                "link": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "The post's public link, when it has one."
                },
                "key": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "The catalog `activity` key the post is ranked by, the same for every post of the subject's list."
                },
                "value": {
                  "type": "number",
                  "format": "double",
                  "minimum": 0,
                  "maximum": 1000000000000000,
                  "description": "The post's latest value of `key`."
                }
              }
            }
          }
        }
      },
      "AnalyticsReportPeriod": {
        "type": "object",
        "additionalProperties": false,
        "description": "One stored period of one subject, cited by the revision it was read from.",
        "required": [
          "periodStart",
          "revision",
          "closed",
          "daysCovered",
          "daysExpected",
          "values"
        ],
        "properties": {
          "periodStart": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "First day of the period."
          },
          "revision": {
            "type": "integer",
            "minimum": 1,
            "description": "The revision of the stored `computed` rollup this row was read from. A later revision of the period does not change a snapshot that cites this one."
          },
          "closed": {
            "type": "boolean",
            "description": "True when that revision was closed (its `closedAt` was set) when the report was made; false while it could still change."
          },
          "daysCovered": {
            "type": "integer",
            "minimum": 0,
            "description": "Days of the period with collected figures."
          },
          "daysExpected": {
            "type": "integer",
            "minimum": 1,
            "description": "Days the period has."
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
            "description": "The figures of the revision, keyed by the catalog's `key`. A figure that was not reported is absent, never zero."
          }
        }
      },
      "AnalyticsReportActivity": {
        "type": "object",
        "additionalProperties": false,
        "description": "One post in a subject's top activities.",
        "required": [
          "platformRef",
          "key",
          "value"
        ],
        "properties": {
          "platformRef": {
            "type": "string",
            "maxLength": 512,
            "description": "The post's identifier on its platform (`activity.platformRef`)."
          },
          "title": {
            "type": "string",
            "maxLength": 500,
            "description": "The post's title or first line, when the platform gives one."
          },
          "link": {
            "type": "string",
            "maxLength": 2048,
            "description": "The post's public link, when it has one."
          },
          "key": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "description": "The catalog `activity` key the post is ranked by, the same for every post of the subject's list."
          },
          "value": {
            "type": "number",
            "format": "double",
            "minimum": 0,
            "maximum": 1000000000000000,
            "description": "The post's latest value of `key`."
          }
        }
      },
      "AnalyticsReportCoverage": {
        "type": "object",
        "additionalProperties": false,
        "description": "How complete the report is, so a reader sees what the figures rest on.",
        "required": [
          "subjects",
          "periods",
          "periodsClosed",
          "periodsOpen",
          "daysCovered",
          "daysExpected"
        ],
        "properties": {
          "subjects": {
            "type": "integer",
            "minimum": 0,
            "description": "Subjects with at least one stored period in the report."
          },
          "periods": {
            "type": "integer",
            "minimum": 0,
            "description": "Stored subject periods in the report."
          },
          "periodsClosed": {
            "type": "integer",
            "minimum": 0,
            "description": "Of `periods`, those whose cited revision was closed."
          },
          "periodsOpen": {
            "type": "integer",
            "minimum": 0,
            "description": "Of `periods`, those whose cited revision was still open."
          },
          "daysCovered": {
            "type": "integer",
            "minimum": 0,
            "description": "Days with collected figures, summed over every subject period."
          },
          "daysExpected": {
            "type": "integer",
            "minimum": 0,
            "description": "Days the periods have, summed over every subject period."
          }
        }
      }
    }
  }
};

export default AnalyticsReportSchema;
