/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MetricDefinitionSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Metric Definition",
    "description": "The catalog of figures a platform can report, the same for every\norganization and seeded from catalog.json in this construct. It also\ndefines the value types the analytics history constructs share, and\nwrite_examples.json in this construct holds worked writes of the figures.\nSee docs/analytics-history-contract.md.\n",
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
    "/api/analytics/metric-definitions": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List the figure catalog",
        "operationId": "listMetricDefinitions",
        "x-mcp": {
          "expose": true,
          "title": "List the analytics figure catalog",
          "scope": "analytics:read",
          "description": "Read-only. Returns the figures each platform can report, ordered by `platform`, `subjectKind`, `scope` and `key`: the key, its unit and its `kind`, which says how it combines over time (`flow` adds across days, `stock` is a level, `cumulative` is a running total, `window` is a period as the platform measured it and never adds). Filter by `platform`, `subjectKind` and `scope`. Send `nextCursor` back as `cursor`, with the same filters, until it is null."
        },
        "description": "Returns catalog rows ordered by (`platform`, `subjectKind`, `scope`,\n`key`). The catalog is not organization data: any signed-in caller reads\nit. A keychain-scoped token is accepted only when its keychain holds View\nLedger Entries, the key of the `analytics:read` scope, so that the hosted MCP\nserver can serve the read; any other scoped token is refused with 403.\n`X-Current-Orgid` selects the organization whose token is checked and\nchanges nothing in the answer. Paging is by cursor (docs/http-api-design.md,\ncursor paging).\n",
        "parameters": [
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
            "name": "subjectKind",
            "in": "query",
            "required": false,
            "description": "Only figures of this kind of subject.",
            "schema": {
              "type": "string",
              "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
              "enum": [
                "page",
                "profile"
              ],
              "x-enum-varnames": [
                "MetricSubjectKindPage",
                "MetricSubjectKindProfile"
              ]
            }
          },
          {
            "name": "scope",
            "in": "query",
            "required": false,
            "description": "Only account or only activity figures.",
            "schema": {
              "type": "string",
              "enum": [
                "account",
                "activity"
              ]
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
            "description": "A page of catalog rows",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of catalog rows.",
                  "additionalProperties": false,
                  "required": [
                    "metricDefinitions",
                    "nextCursor"
                  ],
                  "properties": {
                    "metricDefinitions": {
                      "type": "array",
                      "description": "The rows on this page, in the order the operation states.",
                      "items": {
                        "x-go-type": "MetricDefinition",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Metric Definition Schema",
                        "description": "One row of the figure catalog: a figure a platform can report. Stored in `metric_definitions`,\nkeyed by (`platform`, `subjectKind`, `scope`, `key`). The catalog is the same for every organization,\nso it is the one analytics history table with no `organizationId`; it is seeded from\n`catalog.json` in this construct, and no API writes it. A new platform or figure adds rows here,\nnever a table or a field.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "platform",
                          "subjectKind",
                          "scope",
                          "key",
                          "kind",
                          "unit",
                          "platformName",
                          "description",
                          "lookbackDays"
                        ],
                        "properties": {
                          "platform": {
                            "x-go-type": "platformv1beta3.Platform",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/platform",
                              "name": "platformv1beta3"
                            },
                            "description": "The platform that reports the figure.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 1,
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
                          "subjectKind": {
                            "type": "string",
                            "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
                            "enum": [
                              "page",
                              "profile"
                            ],
                            "x-enum-varnames": [
                              "MetricSubjectKindPage",
                              "MetricSubjectKindProfile"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject_kind"
                            },
                            "x-order": 2
                          },
                          "scope": {
                            "type": "string",
                            "enum": [
                              "account",
                              "activity"
                            ],
                            "description": "`account` for a figure of the subject itself (`metric_daily`, `metric_rollups`), `activity` for a figure of one post (`activity_readings`).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "scope"
                            },
                            "x-order": 3
                          },
                          "key": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 64,
                            "pattern": "^[a-z][A-Za-z0-9]*$",
                            "description": "The figure's name in a `values` document.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "key"
                            },
                            "x-order": 4
                          },
                          "kind": {
                            "type": "string",
                            "enum": [
                              "flow",
                              "stock",
                              "cumulative",
                              "window"
                            ],
                            "x-enum-varnames": [
                              "MetricKindFlow",
                              "MetricKindStock",
                              "MetricKindCumulative",
                              "MetricKindWindow"
                            ],
                            "description": "How the figure combines. `flow` is a day's amount and adds across days; `stock` is a level at a moment and never adds across days; `cumulative` is a running total, where the latest reading wins; `window` covers a period as the platform measured it (a distinct count, a rate, a 30 day total) and never adds.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 5
                          },
                          "unit": {
                            "type": "string",
                            "enum": [
                              "count",
                              "ratio",
                              "minutes",
                              "seconds"
                            ],
                            "x-enum-varnames": [
                              "MetricUnitCount",
                              "MetricUnitRatio",
                              "MetricUnitMinutes",
                              "MetricUnitSeconds"
                            ],
                            "description": "Unit of the value. A `ratio` is a fraction (0.05 is 5%).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "unit"
                            },
                            "x-order": 6
                          },
                          "platformName": {
                            "type": "string",
                            "maxLength": 128,
                            "description": "The platform's own name for the figure, for display.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform_name"
                            },
                            "x-order": 7
                          },
                          "description": {
                            "type": "string",
                            "maxLength": 1000,
                            "description": "What the figure counts.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "description"
                            },
                            "x-order": 8
                          },
                          "shape": {
                            "description": "What a figure's value is. Omitted means `number`, a figure kept in `values`; `topList` is a ranked list of a window, kept in `topLists`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "shape",
                              "json": "shape,omitempty"
                            },
                            "x-order": 9,
                            "type": "string",
                            "enum": [
                              "number",
                              "topList"
                            ],
                            "x-enum-varnames": [
                              "MetricShapeNumber",
                              "MetricShapeTopList"
                            ]
                          },
                          "lookbackDays": {
                            "type": "integer",
                            "minimum": 0,
                            "maximum": 3650,
                            "description": "How many days back the platform still serves the figure, so how long a day that was not collected can be filled in from the platform. `0` means the platform keeps no past value: the figure is read as it stands, and a day nobody read leaves a gap that no later read fills. `3650` (ten years) is the catalog's value for a platform that states no limit. GitHub's traffic figures are `14`; an Instagram daily figure is `30`; a figure of a post whose reading the platform withholds after a month is `30`. The value is the catalog's reading of the platform, changed by a catalog release when the platform changes. It lets a server warn an account before a profile left unread loses figures. See docs/analytics-history-contract.md.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "lookback_days"
                            },
                            "x-order": 10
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
      "subjectKind": {
        "name": "subjectKind",
        "in": "query",
        "required": false,
        "description": "Only figures of this kind of subject.",
        "schema": {
          "type": "string",
          "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
          "enum": [
            "page",
            "profile"
          ],
          "x-enum-varnames": [
            "MetricSubjectKindPage",
            "MetricSubjectKindProfile"
          ]
        }
      },
      "scope": {
        "name": "scope",
        "in": "query",
        "required": false,
        "description": "Only account or only activity figures.",
        "schema": {
          "type": "string",
          "enum": [
            "account",
            "activity"
          ]
        }
      }
    },
    "schemas": {
      "MetricDefinition": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Metric Definition Schema",
        "description": "One row of the figure catalog: a figure a platform can report. Stored in `metric_definitions`,\nkeyed by (`platform`, `subjectKind`, `scope`, `key`). The catalog is the same for every organization,\nso it is the one analytics history table with no `organizationId`; it is seeded from\n`catalog.json` in this construct, and no API writes it. A new platform or figure adds rows here,\nnever a table or a field.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "platform",
          "subjectKind",
          "scope",
          "key",
          "kind",
          "unit",
          "platformName",
          "description",
          "lookbackDays"
        ],
        "properties": {
          "platform": {
            "x-go-type": "platformv1beta3.Platform",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/platform",
              "name": "platformv1beta3"
            },
            "description": "The platform that reports the figure.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 1,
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
          "subjectKind": {
            "type": "string",
            "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
            "enum": [
              "page",
              "profile"
            ],
            "x-enum-varnames": [
              "MetricSubjectKindPage",
              "MetricSubjectKindProfile"
            ],
            "x-oapi-codegen-extra-tags": {
              "db": "subject_kind"
            },
            "x-order": 2
          },
          "scope": {
            "type": "string",
            "enum": [
              "account",
              "activity"
            ],
            "description": "`account` for a figure of the subject itself (`metric_daily`, `metric_rollups`), `activity` for a figure of one post (`activity_readings`).",
            "x-oapi-codegen-extra-tags": {
              "db": "scope"
            },
            "x-order": 3
          },
          "key": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[a-z][A-Za-z0-9]*$",
            "description": "The figure's name in a `values` document.",
            "x-oapi-codegen-extra-tags": {
              "db": "key"
            },
            "x-order": 4
          },
          "kind": {
            "type": "string",
            "enum": [
              "flow",
              "stock",
              "cumulative",
              "window"
            ],
            "x-enum-varnames": [
              "MetricKindFlow",
              "MetricKindStock",
              "MetricKindCumulative",
              "MetricKindWindow"
            ],
            "description": "How the figure combines. `flow` is a day's amount and adds across days; `stock` is a level at a moment and never adds across days; `cumulative` is a running total, where the latest reading wins; `window` covers a period as the platform measured it (a distinct count, a rate, a 30 day total) and never adds.",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 5
          },
          "unit": {
            "type": "string",
            "enum": [
              "count",
              "ratio",
              "minutes",
              "seconds"
            ],
            "x-enum-varnames": [
              "MetricUnitCount",
              "MetricUnitRatio",
              "MetricUnitMinutes",
              "MetricUnitSeconds"
            ],
            "description": "Unit of the value. A `ratio` is a fraction (0.05 is 5%).",
            "x-oapi-codegen-extra-tags": {
              "db": "unit"
            },
            "x-order": 6
          },
          "platformName": {
            "type": "string",
            "maxLength": 128,
            "description": "The platform's own name for the figure, for display.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform_name"
            },
            "x-order": 7
          },
          "description": {
            "type": "string",
            "maxLength": 1000,
            "description": "What the figure counts.",
            "x-oapi-codegen-extra-tags": {
              "db": "description"
            },
            "x-order": 8
          },
          "shape": {
            "description": "What a figure's value is. Omitted means `number`, a figure kept in `values`; `topList` is a ranked list of a window, kept in `topLists`.",
            "x-oapi-codegen-extra-tags": {
              "db": "shape",
              "json": "shape,omitempty"
            },
            "x-order": 9,
            "type": "string",
            "enum": [
              "number",
              "topList"
            ],
            "x-enum-varnames": [
              "MetricShapeNumber",
              "MetricShapeTopList"
            ]
          },
          "lookbackDays": {
            "type": "integer",
            "minimum": 0,
            "maximum": 3650,
            "description": "How many days back the platform still serves the figure, so how long a day that was not collected can be filled in from the platform. `0` means the platform keeps no past value: the figure is read as it stands, and a day nobody read leaves a gap that no later read fills. `3650` (ten years) is the catalog's value for a platform that states no limit. GitHub's traffic figures are `14`; an Instagram daily figure is `30`; a figure of a post whose reading the platform withholds after a month is `30`. The value is the catalog's reading of the platform, changed by a catalog release when the platform changes. It lets a server warn an account before a profile left unread loses figures. See docs/analytics-history-contract.md.",
            "x-oapi-codegen-extra-tags": {
              "db": "lookback_days"
            },
            "x-order": 10
          }
        }
      },
      "MetricDefinitionPage": {
        "type": "object",
        "description": "One cursor page of catalog rows.",
        "additionalProperties": false,
        "required": [
          "metricDefinitions",
          "nextCursor"
        ],
        "properties": {
          "metricDefinitions": {
            "type": "array",
            "description": "The rows on this page, in the order the operation states.",
            "items": {
              "x-go-type": "MetricDefinition",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Metric Definition Schema",
              "description": "One row of the figure catalog: a figure a platform can report. Stored in `metric_definitions`,\nkeyed by (`platform`, `subjectKind`, `scope`, `key`). The catalog is the same for every organization,\nso it is the one analytics history table with no `organizationId`; it is seeded from\n`catalog.json` in this construct, and no API writes it. A new platform or figure adds rows here,\nnever a table or a field.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "platform",
                "subjectKind",
                "scope",
                "key",
                "kind",
                "unit",
                "platformName",
                "description",
                "lookbackDays"
              ],
              "properties": {
                "platform": {
                  "x-go-type": "platformv1beta3.Platform",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/platform",
                    "name": "platformv1beta3"
                  },
                  "description": "The platform that reports the figure.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 1,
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
                "subjectKind": {
                  "type": "string",
                  "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
                  "enum": [
                    "page",
                    "profile"
                  ],
                  "x-enum-varnames": [
                    "MetricSubjectKindPage",
                    "MetricSubjectKindProfile"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject_kind"
                  },
                  "x-order": 2
                },
                "scope": {
                  "type": "string",
                  "enum": [
                    "account",
                    "activity"
                  ],
                  "description": "`account` for a figure of the subject itself (`metric_daily`, `metric_rollups`), `activity` for a figure of one post (`activity_readings`).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "scope"
                  },
                  "x-order": 3
                },
                "key": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[a-z][A-Za-z0-9]*$",
                  "description": "The figure's name in a `values` document.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "key"
                  },
                  "x-order": 4
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "flow",
                    "stock",
                    "cumulative",
                    "window"
                  ],
                  "x-enum-varnames": [
                    "MetricKindFlow",
                    "MetricKindStock",
                    "MetricKindCumulative",
                    "MetricKindWindow"
                  ],
                  "description": "How the figure combines. `flow` is a day's amount and adds across days; `stock` is a level at a moment and never adds across days; `cumulative` is a running total, where the latest reading wins; `window` covers a period as the platform measured it (a distinct count, a rate, a 30 day total) and never adds.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 5
                },
                "unit": {
                  "type": "string",
                  "enum": [
                    "count",
                    "ratio",
                    "minutes",
                    "seconds"
                  ],
                  "x-enum-varnames": [
                    "MetricUnitCount",
                    "MetricUnitRatio",
                    "MetricUnitMinutes",
                    "MetricUnitSeconds"
                  ],
                  "description": "Unit of the value. A `ratio` is a fraction (0.05 is 5%).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "unit"
                  },
                  "x-order": 6
                },
                "platformName": {
                  "type": "string",
                  "maxLength": 128,
                  "description": "The platform's own name for the figure, for display.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform_name"
                  },
                  "x-order": 7
                },
                "description": {
                  "type": "string",
                  "maxLength": 1000,
                  "description": "What the figure counts.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "description"
                  },
                  "x-order": 8
                },
                "shape": {
                  "description": "What a figure's value is. Omitted means `number`, a figure kept in `values`; `topList` is a ranked list of a window, kept in `topLists`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "shape",
                    "json": "shape,omitempty"
                  },
                  "x-order": 9,
                  "type": "string",
                  "enum": [
                    "number",
                    "topList"
                  ],
                  "x-enum-varnames": [
                    "MetricShapeNumber",
                    "MetricShapeTopList"
                  ]
                },
                "lookbackDays": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 3650,
                  "description": "How many days back the platform still serves the figure, so how long a day that was not collected can be filled in from the platform. `0` means the platform keeps no past value: the figure is read as it stands, and a day nobody read leaves a gap that no later read fills. `3650` (ten years) is the catalog's value for a platform that states no limit. GitHub's traffic figures are `14`; an Instagram daily figure is `30`; a figure of a post whose reading the platform withholds after a month is `30`. The value is the catalog's reading of the platform, changed by a catalog release when the platform changes. It lets a server warn an account before a profile left unread loses figures. See docs/analytics-history-contract.md.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "lookback_days"
                  },
                  "x-order": 10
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
      },
      "MetricSubjectKind": {
        "type": "string",
        "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
        "enum": [
          "page",
          "profile"
        ],
        "x-enum-varnames": [
          "MetricSubjectKindPage",
          "MetricSubjectKindProfile"
        ]
      },
      "MetricShape": {
        "type": "string",
        "description": "What a figure's value is: a `number` kept in a row's `values`, or a `topList` kept in its `topLists`.",
        "enum": [
          "number",
          "topList"
        ],
        "x-enum-varnames": [
          "MetricShapeNumber",
          "MetricShapeTopList"
        ]
      },
      "MetricTopList": {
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
      "MetricTopListEntry": {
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
      },
      "MetricSource": {
        "type": "string",
        "description": "How figures were obtained: an export file, the platform's API, or the platform's page in a browser.",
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
      "MetricCollector": {
        "type": "string",
        "description": "Where a collector ran.",
        "enum": [
          "service",
          "desktop"
        ],
        "x-enum-varnames": [
          "MetricCollectorService",
          "MetricCollectorDesktop"
        ]
      },
      "MetricReadWith": {
        "type": "string",
        "description": "The kind of credential a row's latest read used, on a platform that can be read with more than one: the platform's app installed on the account, or a personal access token. It names a kind of credential, never a token or any part of one.",
        "enum": [
          "app",
          "personal_access_token"
        ],
        "x-enum-varnames": [
          "MetricReadWithApp",
          "MetricReadWithPersonalAccessToken"
        ]
      },
      "HistoryWindow": {
        "type": "object",
        "additionalProperties": false,
        "description": "What the organization's plan let a history read show, so that no client has to guess. The window is enforced by the store on read, whatever `since` asked for; the plan never windows a write, whose accepted days are the capabilities document's `analyticsWriteWindow`. See docs/analytics-history-contract.md.",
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
      "StorageLimitData": {
        "type": "string",
        "description": "What a storage limit bounds: the numbers of `metric_daily`, `activities`, `activity_readings` and `metric_rollups` of the subject, so the sums computed from them go with them (`figures`), or the text of a post kept in an activity's `title` (`postText`). A rollup or an activity's `latestValues` carries no source column, so it counts as read from a source when any row it is computed from carries it; the deletion recomputes it from the rows that remain.",
        "enum": [
          "figures",
          "postText"
        ],
        "x-enum-varnames": [
          "StorageLimitDataFigures",
          "StorageLimitDataPostText"
        ]
      },
      "StorageLimitUnit": {
        "type": "string",
        "description": "The unit of a storage limit's `amount`. `hours` and `days` are exact; `months` and `years` are calendar months and years counted back from the day a deletion runs.",
        "enum": [
          "hours",
          "days",
          "months",
          "years"
        ],
        "x-enum-varnames": [
          "StorageLimitUnitHours",
          "StorageLimitUnitDays",
          "StorageLimitUnitMonths",
          "StorageLimitUnitYears"
        ]
      },
      "StorageLimit": {
        "type": "object",
        "additionalProperties": false,
        "description": "How long a platform lets Blowhorn keep what it read, one row of `storage_limits.json` in this construct. The key is (`platform`, `subjectKind`, `source`, `data`). A server deletes what is older than the limit; where no row matches, no platform limit applies and the server's own rule on keeping applies. A deletion compares a row's `readAt` with `Cutoff(now)`, a rollup or an activity's `latestValues` the newest `readAt` of the rows it is computed from, and an activity's `title` (`postText`) its `titleReadAt`, for a title whose `titleSource` is the limit's `source` (a title with no `titleSource` is covered by no limit, and a write that does not carry the title never moves `titleReadAt`); it runs at least once per `unit`, so an `hours` limit is deleted hourly. It is data, never a table: no route writes it. See docs/analytics-history-contract.md.",
        "required": [
          "platform",
          "subjectKind",
          "source",
          "data",
          "amount",
          "unit",
          "exportable",
          "basis"
        ],
        "properties": {
          "platform": {
            "x-go-type": "platformv1beta3.Platform",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/platform",
              "name": "platformv1beta3"
            },
            "description": "The platform whose terms set the limit.",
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
          "subjectKind": {
            "type": "string",
            "description": "Whether a subject is a page (a page, channel, workspace or repository) or a person's profile.",
            "enum": [
              "page",
              "profile"
            ],
            "x-enum-varnames": [
              "MetricSubjectKindPage",
              "MetricSubjectKindProfile"
            ]
          },
          "source": {
            "description": "How the covered data was obtained. A limit of the platform's API does not cover an export file the person downloaded.",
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
          "data": {
            "description": "What the limit bounds.",
            "type": "string",
            "enum": [
              "figures",
              "postText"
            ],
            "x-enum-varnames": [
              "StorageLimitDataFigures",
              "StorageLimitDataPostText"
            ]
          },
          "amount": {
            "type": "integer",
            "minimum": 1,
            "description": "How many `unit`s the data may be kept."
          },
          "unit": {
            "description": "The unit of `amount`.",
            "type": "string",
            "enum": [
              "hours",
              "days",
              "months",
              "years"
            ],
            "x-enum-varnames": [
              "StorageLimitUnitHours",
              "StorageLimitUnitDays",
              "StorageLimitUnitMonths",
              "StorageLimitUnitYears"
            ]
          },
          "exportable": {
            "type": "boolean",
            "description": "Whether `listAnalyticsTakeOut` may return the covered rows. False where the platform lets the data be shown only inside Blowhorn: the take-out leaves out the rows of a subject, platform and source the limit names, and so do reports. A rollup or an activity's `latestValues` counts as read from that source when any row it is computed from carries it, so the exclusion reaches it. See docs/analytics-history-contract.md."
          },
          "basis": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1000,
            "description": "Where the limit comes from, in the platform's words or the owner's recorded choice, so a reader can tell a term from a decision."
          }
        }
      }
    }
  }
};

export default MetricDefinitionSchema;
