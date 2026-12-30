/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ActivityReadingSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Activity Reading",
    "description": "An activity's running figures on each day it was read. The read acts only in\nthe organization of the session (X-Current-Orgid, then the selected\norganization). See docs/analytics-history-contract.md.\n",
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
    "/api/analytics/activity-readings": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List an activity's readings",
        "operationId": "listActivityReadings",
        "description": "Returns one activity's readings in a range, oldest first by `readingDate`.\nAn activity that is not the organization's answers 404. Paging is by cursor\n(docs/http-api-design.md, cursor paging). Authorization: View Ledger Entries\n(Workflow Management / Ledgers) in the session organization.\nThe plan windows this read (docs/analytics-history-contract.md, \"The plan\nwindow\"): it answers no row dated before `historyWindow.earliestShown`,\nwhatever `since` asked for, and `historyWindow` says what happened.\n",
        "parameters": [
          {
            "name": "activityId",
            "in": "query",
            "required": true,
            "description": "The activity whose readings to return.",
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
            "description": "A page of readings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of activity readings.",
                  "additionalProperties": false,
                  "required": [
                    "activityReadings",
                    "nextCursor",
                    "historyWindow"
                  ],
                  "properties": {
                    "activityReadings": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "ActivityReading",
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
                          "activityId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ActivityID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "activity_id"
                            },
                            "x-order": 2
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
        "summary": "Write activity readings",
        "operationId": "upsertActivityReadings",
        "description": "Upserts each reading by (`activityId`, `readingDate`), merging by figure as\ndaily rows do, and updates the activity's `latestValues` and\n`latestReadingDate`. A key the catalog does not list for the subject's\nplatform and kind, at scope `activity`, answers 400, and the 400 names each\nrefused key; an activity that is not\nthe organization's answers 404. All rows are written or none; a row named\ntwice in one batch answers 400. Authorization: a live member of the session\norganization, the rule of the ledger writes these replace.\n",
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
                "description": "Readings to write in one request.",
                "required": [
                  "activityReadings"
                ],
                "properties": {
                  "activityReadings": {
                    "type": "array",
                    "description": "The rows.",
                    "minItems": 1,
                    "maxItems": 500,
                    "items": {
                      "x-go-type": "ActivityReadingPayload",
                      "type": "object",
                      "additionalProperties": false,
                      "description": "One activity's figures for a day, upserted by (`activityId`, `readingDate`).",
                      "required": [
                        "activityId",
                        "readingDate",
                        "values",
                        "source",
                        "readAt"
                      ],
                      "properties": {
                        "activityId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ActivityID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "activity_id"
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
            "description": "The stored readings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The stored readings.",
                  "required": [
                    "activityReadings"
                  ],
                  "properties": {
                    "activityReadings": {
                      "type": "array",
                      "description": "The rows.",
                      "minItems": 0,
                      "maxItems": 500,
                      "items": {
                        "x-go-type": "ActivityReading",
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
                          "activityId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ActivityID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "activity_id"
                            },
                            "x-order": 2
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
      "activityId": {
        "name": "activityId",
        "in": "query",
        "required": true,
        "description": "The activity whose readings to return.",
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
      "ActivityReading": {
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
          "activityId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ActivityID",
            "x-oapi-codegen-extra-tags": {
              "db": "activity_id"
            },
            "x-order": 2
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
      },
      "ActivityReadingPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "One activity's figures for a day, upserted by (`activityId`, `readingDate`).",
        "required": [
          "activityId",
          "readingDate",
          "values",
          "source",
          "readAt"
        ],
        "properties": {
          "activityId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ActivityID",
            "x-oapi-codegen-extra-tags": {
              "db": "activity_id"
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
          }
        }
      },
      "ActivityReadingsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Readings to write in one request.",
        "required": [
          "activityReadings"
        ],
        "properties": {
          "activityReadings": {
            "type": "array",
            "description": "The rows.",
            "minItems": 1,
            "maxItems": 500,
            "items": {
              "x-go-type": "ActivityReadingPayload",
              "type": "object",
              "additionalProperties": false,
              "description": "One activity's figures for a day, upserted by (`activityId`, `readingDate`).",
              "required": [
                "activityId",
                "readingDate",
                "values",
                "source",
                "readAt"
              ],
              "properties": {
                "activityId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ActivityID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "activity_id"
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
                }
              }
            }
          }
        }
      },
      "ActivityReadings": {
        "type": "object",
        "additionalProperties": false,
        "description": "The stored readings.",
        "required": [
          "activityReadings"
        ],
        "properties": {
          "activityReadings": {
            "type": "array",
            "description": "The rows.",
            "minItems": 0,
            "maxItems": 500,
            "items": {
              "x-go-type": "ActivityReading",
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
                "activityId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ActivityID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "activity_id"
                  },
                  "x-order": 2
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
          }
        }
      },
      "ActivityReadingPage": {
        "type": "object",
        "description": "One cursor page of activity readings.",
        "additionalProperties": false,
        "required": [
          "activityReadings",
          "nextCursor",
          "historyWindow"
        ],
        "properties": {
          "activityReadings": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "ActivityReading",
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
                "activityId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ActivityID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "activity_id"
                  },
                  "x-order": 2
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

export default ActivityReadingSchema;
