/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MetricDefinitionSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Metric Definition",
    "description": "The catalog of figures a platform can report, the same for every\norganization and seeded from catalog.json in this construct. It also\ndefines the value types the analytics history constructs share. See\ndocs/analytics-history-contract.md.\n",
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
        "description": "Returns catalog rows ordered by (`platform`, `subjectKind`, `scope`,\n`key`). The catalog is not organization data: any signed-in caller reads\nit, except a keychain-scoped token, which is refused with 403. Paging is by\ncursor (docs/http-api-design.md, cursor paging).\n",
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
            "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor` ends the list.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 500,
              "default": 100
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
                          "description"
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
        "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor` ends the list.",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 500,
          "default": 100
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
          "description"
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
                "description"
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
      }
    }
  }
};

export default MetricDefinitionSchema;
