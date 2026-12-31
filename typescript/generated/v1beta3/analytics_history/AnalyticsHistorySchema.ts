/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const AnalyticsHistorySchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Analytics History",
    "description": "OpenAPI schema for follower readings of the organization's profiles and\npages, the series behind follower growth. The posting client records a\nreading as an entry of the organization's `analytics-history` ledger\n(see the ledger construct) each time it collects analytics on a\ncomputer; this construct names the entry value's shape and declares the\ntyped read over that ledger. The read is the only operation: readings\nare written through the ledger routes.\nOrganization scope: the read acts only in the organization the session\nresolved to (X-Current-Orgid, then the user's selected organization),\nand only when the caller is a live member of it.\nAuthorization: the read requires View Ledger Entries (Workflow\nManagement / Ledgers) in that organization; a caller without it\nreceives a 403 before any row is read.\nSee docs/analytics-contract.md.\n",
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
    "/api/analytics/follower-history": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List follower readings",
        "operationId": "listFollowerHistory",
        "x-mcp": {
          "expose": true,
          "title": "Read follower history",
          "scope": "analytics:read",
          "description": "Read-only. Returns follower readings of the organization's profiles and pages, one row per `subject`, `kind`, `platform` and `readingDate`: the running `followers` total and, where the platform reports them, `following`, `new30d` (a page's measured new followers over 30 days), `impressions` and `reactions`. Filter by `subject` (the exact profile or page name), `kind` (`page` or `profile`), `platform`, and `since` and `until` days (inclusive). Rows come oldest day first; send `nextCursor` back as `cursor`, with the same filters, until it is null. Growth between two days is the difference of their `followers`; a day with no row was not read, which is not a zero. `latestReadingAt` is when the newest reading matching the filters (whatever the days and cursor) was recorded: readings exist only when a computer or a hosted runner collected analytics, so a null or old value means the figures are stale. An `X-Current-Orgid` that is not a UUID, a malformed day, `since` after `until` or a cursor the server did not issue answers 400."
        },
        "description": "Returns the organization's follower readings from its\n`analytics-history` ledger, oldest `readingDate` first, then by\n`subject`, `kind` and `platform`. `subject`, `kind` and `platform`\nmatch exactly; `since` and `until` bound `readingDate`, both\ninclusive. Each row is the entry's value mapped to camelCase; a value\nthe server cannot read as an AnalyticsHistory row (a missing key\nfield, a figure that is not a number, another organization's\n`organization_id`) is left out, never answered as zeros.\n`latestReadingAt` is the latest `updatedAt` of the entries that match\n`subject`, `kind` and `platform`, ignoring the days and the cursor;\nnull when none does. Paging is by cursor (docs/http-api-design.md,\ncursor paging). An `X-Current-Orgid` that is not a UUID, a\nmalformed day, `since` after `until`, or a cursor the server did not\nissue for these filters answers 400.\n",
        "parameters": [
          {
            "name": "subject",
            "in": "query",
            "required": false,
            "description": "Only readings of this profile or page, by its exact name.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "kind",
            "in": "query",
            "required": false,
            "description": "Only readings of pages (`page`) or of profiles' own accounts (`profile`).",
            "schema": {
              "type": "string",
              "enum": [
                "page",
                "profile"
              ]
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only readings on this platform (for example `linkedin`).",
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
            "description": "Only readings taken on or after this day (an ISO calendar date).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only readings taken on or before this day (an ISO calendar date).",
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
            "description": "A page of follower readings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of follower readings.",
                  "additionalProperties": false,
                  "required": [
                    "followerHistory",
                    "nextCursor",
                    "latestReadingAt"
                  ],
                  "properties": {
                    "followerHistory": {
                      "type": "array",
                      "description": "The readings on this page, oldest day first.",
                      "items": {
                        "x-go-type": "AnalyticsHistory",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Analytics History Schema",
                        "description": "One follower reading of a profile or a page on one day, as stored in the\norganization's `analytics-history` ledger: the running follower total and,\nwhere the platform reports them, the following count, the page's measured\nnew followers over 30 days, and its impressions and reactions totals at\nthe reading. The posting client records a reading each time it collects\nanalytics on a computer, or a hosted runner records it in the account; Cloud itself collects nothing. One row is\none (organizationId, subject, kind, platform, readingDate): the ledger\nkeeps one entry per key, so a second collection on the same day replaces\nthat day's reading and readings of other days are never changed. The\nledger entry's `value` carries these fields in the store's snake_case\ncolumn names (`reading_date`, `new_30d`); the typed read\n(`listFollowerHistory`) answers them in the camelCase below. Every figure\nis nullable: a figure the platform did not show is null, never zero.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "subject",
                          "kind",
                          "platform",
                          "readingDate",
                          "username"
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
                          "subject": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 255,
                            "description": "The profile name or the page display name the reading is of.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject"
                            },
                            "x-order": 2
                          },
                          "kind": {
                            "type": "string",
                            "enum": [
                              "page",
                              "profile"
                            ],
                            "description": "Whether the subject is a page (a company or showcase page) or a posting profile's own account.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 3
                          },
                          "platform": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 64,
                            "description": "The platform the account or page is on (`linkedin`, `x` and `youtube` record readings today).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 4
                          },
                          "readingDate": {
                            "type": "string",
                            "format": "date",
                            "description": "The day the reading was taken, as an ISO calendar date.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reading_date"
                            },
                            "x-order": 5
                          },
                          "username": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The account's handle on the platform; empty when the collector did not read one.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "username"
                            },
                            "x-order": 6
                          },
                          "followers": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Followers at the reading (a running total, not a change); null when the platform did not show it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "followers"
                            },
                            "x-order": 7
                          },
                          "following": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "Accounts the subject follows at the reading; null when the platform does not report it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "following"
                            },
                            "x-order": 8
                          },
                          "new30d": {
                            "type": "integer",
                            "nullable": true,
                            "description": "New followers over the 30 days before the reading, as the platform measures them (LinkedIn pages). Net of unfollows, so it can be negative. Null when the platform does not report it.",
                            "x-go-name": "New30d",
                            "x-oapi-codegen-extra-tags": {
                              "db": "new_30d"
                            },
                            "x-order": 9
                          },
                          "impressions": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The subject's impressions total at the reading, where the platform reports one; null otherwise.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "impressions"
                            },
                            "x-order": 10
                          },
                          "reactions": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The subject's reactions total at the reading, where the platform reports one; null otherwise.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "reactions"
                            },
                            "x-order": 11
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
                      "description": "When the newest reading matching `subject`, `kind` and `platform` was recorded, whatever the days and the cursor; null when there is none. Readings exist only when a computer or a hosted runner collected analytics, so this says how fresh the figures are."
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
        "description": "Only readings of this profile or page, by its exact name.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "kind": {
        "name": "kind",
        "in": "query",
        "required": false,
        "description": "Only readings of pages (`page`) or of profiles' own accounts (`profile`).",
        "schema": {
          "type": "string",
          "enum": [
            "page",
            "profile"
          ]
        }
      },
      "platform": {
        "name": "platform",
        "in": "query",
        "required": false,
        "description": "Only readings on this platform (for example `linkedin`).",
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
        "description": "Only readings taken on or after this day (an ISO calendar date).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only readings taken on or before this day (an ISO calendar date).",
        "schema": {
          "type": "string",
          "format": "date"
        }
      }
    },
    "schemas": {
      "AnalyticsHistory": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Analytics History Schema",
        "description": "One follower reading of a profile or a page on one day, as stored in the\norganization's `analytics-history` ledger: the running follower total and,\nwhere the platform reports them, the following count, the page's measured\nnew followers over 30 days, and its impressions and reactions totals at\nthe reading. The posting client records a reading each time it collects\nanalytics on a computer, or a hosted runner records it in the account; Cloud itself collects nothing. One row is\none (organizationId, subject, kind, platform, readingDate): the ledger\nkeeps one entry per key, so a second collection on the same day replaces\nthat day's reading and readings of other days are never changed. The\nledger entry's `value` carries these fields in the store's snake_case\ncolumn names (`reading_date`, `new_30d`); the typed read\n(`listFollowerHistory`) answers them in the camelCase below. Every figure\nis nullable: a figure the platform did not show is null, never zero.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "subject",
          "kind",
          "platform",
          "readingDate",
          "username"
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
          "subject": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "The profile name or the page display name the reading is of.",
            "x-oapi-codegen-extra-tags": {
              "db": "subject"
            },
            "x-order": 2
          },
          "kind": {
            "type": "string",
            "enum": [
              "page",
              "profile"
            ],
            "description": "Whether the subject is a page (a company or showcase page) or a posting profile's own account.",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 3
          },
          "platform": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "description": "The platform the account or page is on (`linkedin`, `x` and `youtube` record readings today).",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 4
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The day the reading was taken, as an ISO calendar date.",
            "x-oapi-codegen-extra-tags": {
              "db": "reading_date"
            },
            "x-order": 5
          },
          "username": {
            "type": "string",
            "maxLength": 255,
            "description": "The account's handle on the platform; empty when the collector did not read one.",
            "x-oapi-codegen-extra-tags": {
              "db": "username"
            },
            "x-order": 6
          },
          "followers": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Followers at the reading (a running total, not a change); null when the platform did not show it.",
            "x-oapi-codegen-extra-tags": {
              "db": "followers"
            },
            "x-order": 7
          },
          "following": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Accounts the subject follows at the reading; null when the platform does not report it.",
            "x-oapi-codegen-extra-tags": {
              "db": "following"
            },
            "x-order": 8
          },
          "new30d": {
            "type": "integer",
            "nullable": true,
            "description": "New followers over the 30 days before the reading, as the platform measures them (LinkedIn pages). Net of unfollows, so it can be negative. Null when the platform does not report it.",
            "x-go-name": "New30d",
            "x-oapi-codegen-extra-tags": {
              "db": "new_30d"
            },
            "x-order": 9
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The subject's impressions total at the reading, where the platform reports one; null otherwise.",
            "x-oapi-codegen-extra-tags": {
              "db": "impressions"
            },
            "x-order": 10
          },
          "reactions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The subject's reactions total at the reading, where the platform reports one; null otherwise.",
            "x-oapi-codegen-extra-tags": {
              "db": "reactions"
            },
            "x-order": 11
          }
        }
      },
      "AnalyticsHistoryPayload": {
        "type": "object",
        "description": "One follower reading as the posting client records it, the value of\nan `analytics-history` ledger entry. Contains only client-settable\nfields; the row has no server-generated fields, because the ledger\nstores the value as sent (the entry envelope carries the entry's own\ntimestamps), so the payload and the stored row (AnalyticsHistory)\nshare one field set.\n",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "subject",
          "kind",
          "platform",
          "readingDate",
          "username"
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
          "subject": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "The profile name or the page display name the reading is of."
          },
          "kind": {
            "type": "string",
            "enum": [
              "page",
              "profile"
            ],
            "description": "Whether the subject is a page (a company or showcase page) or a posting profile's own account."
          },
          "platform": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "description": "The platform the account or page is on (`linkedin`, `x` and `youtube` record readings today)."
          },
          "readingDate": {
            "type": "string",
            "format": "date",
            "description": "The day the reading was taken, as an ISO calendar date."
          },
          "username": {
            "type": "string",
            "maxLength": 255,
            "description": "The account's handle on the platform; empty when the collector did not read one."
          },
          "followers": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Followers at the reading (a running total, not a change); null when the platform did not show it."
          },
          "following": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Accounts the subject follows at the reading; null when the platform does not report it."
          },
          "new30d": {
            "type": "integer",
            "nullable": true,
            "description": "New followers over the 30 days before the reading, as the platform measures them (LinkedIn pages). Net of unfollows, so it can be negative. Null when the platform does not report it.",
            "x-go-name": "New30d"
          },
          "impressions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The subject's impressions total at the reading, where the platform reports one; null otherwise."
          },
          "reactions": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The subject's reactions total at the reading, where the platform reports one; null otherwise."
          }
        }
      },
      "FollowerHistoryPage": {
        "type": "object",
        "description": "One cursor page of follower readings.",
        "additionalProperties": false,
        "required": [
          "followerHistory",
          "nextCursor",
          "latestReadingAt"
        ],
        "properties": {
          "followerHistory": {
            "type": "array",
            "description": "The readings on this page, oldest day first.",
            "items": {
              "x-go-type": "AnalyticsHistory",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Analytics History Schema",
              "description": "One follower reading of a profile or a page on one day, as stored in the\norganization's `analytics-history` ledger: the running follower total and,\nwhere the platform reports them, the following count, the page's measured\nnew followers over 30 days, and its impressions and reactions totals at\nthe reading. The posting client records a reading each time it collects\nanalytics on a computer, or a hosted runner records it in the account; Cloud itself collects nothing. One row is\none (organizationId, subject, kind, platform, readingDate): the ledger\nkeeps one entry per key, so a second collection on the same day replaces\nthat day's reading and readings of other days are never changed. The\nledger entry's `value` carries these fields in the store's snake_case\ncolumn names (`reading_date`, `new_30d`); the typed read\n(`listFollowerHistory`) answers them in the camelCase below. Every figure\nis nullable: a figure the platform did not show is null, never zero.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "subject",
                "kind",
                "platform",
                "readingDate",
                "username"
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
                "subject": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 255,
                  "description": "The profile name or the page display name the reading is of.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject"
                  },
                  "x-order": 2
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "page",
                    "profile"
                  ],
                  "description": "Whether the subject is a page (a company or showcase page) or a posting profile's own account.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 3
                },
                "platform": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "The platform the account or page is on (`linkedin`, `x` and `youtube` record readings today).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 4
                },
                "readingDate": {
                  "type": "string",
                  "format": "date",
                  "description": "The day the reading was taken, as an ISO calendar date.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reading_date"
                  },
                  "x-order": 5
                },
                "username": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The account's handle on the platform; empty when the collector did not read one.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "username"
                  },
                  "x-order": 6
                },
                "followers": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Followers at the reading (a running total, not a change); null when the platform did not show it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "followers"
                  },
                  "x-order": 7
                },
                "following": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "Accounts the subject follows at the reading; null when the platform does not report it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "following"
                  },
                  "x-order": 8
                },
                "new30d": {
                  "type": "integer",
                  "nullable": true,
                  "description": "New followers over the 30 days before the reading, as the platform measures them (LinkedIn pages). Net of unfollows, so it can be negative. Null when the platform does not report it.",
                  "x-go-name": "New30d",
                  "x-oapi-codegen-extra-tags": {
                    "db": "new_30d"
                  },
                  "x-order": 9
                },
                "impressions": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The subject's impressions total at the reading, where the platform reports one; null otherwise.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "impressions"
                  },
                  "x-order": 10
                },
                "reactions": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The subject's reactions total at the reading, where the platform reports one; null otherwise.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "reactions"
                  },
                  "x-order": 11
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
            "description": "When the newest reading matching `subject`, `kind` and `platform` was recorded, whatever the days and the cursor; null when there is none. Readings exist only when a computer or a hosted runner collected analytics, so this says how fresh the figures are."
          }
        }
      }
    }
  }
};

export default AnalyticsHistorySchema;
