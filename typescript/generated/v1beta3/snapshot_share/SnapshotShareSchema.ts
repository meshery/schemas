/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const SnapshotShareSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Snapshot Share",
    "description": "Sharing an analytics snapshot with named email addresses. A member names a\nrecipient; the server mails that address a link that expires 30 days after\nit is created and can be revoked. The person who holds the link opens the snapshot\nwithout an account, and sees only what `SharedSnapshot` carries. Every route\nbut `openSharedSnapshot` is Cloud-only and acts only in the organization of\nthe session (X-Current-Orgid, then the selected organization). See\ndocs/analytics-reports-contract.md.\n",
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
    "/api/analytics/snapshot-shares": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "List snapshot shares",
        "operationId": "listSnapshotShares",
        "description": "Returns the organization's snapshot shares, newest first by `createdAt`,\nthen `id`. Narrow them with `snapshotId` and `revoked`. A share past its\n`expiresAt` is still listed. Paging is by cursor (docs/http-api-design.md,\ncursor paging). Needs `BlowhornAnalyticsReports` of 2 on the\norganization's plan, else 403 with `planRequirement`. Authorization: Share\nanalytics snapshots (Workflow Management / Schedules) in the session\norganization, because a share lists outside addresses.\n",
        "parameters": [
          {
            "name": "snapshotId",
            "in": "query",
            "required": false,
            "description": "Only the shares of this snapshot.",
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
            "name": "revoked",
            "in": "query",
            "required": false,
            "description": "Only shares that are revoked (`true`) or not (`false`).",
            "schema": {
              "type": "boolean"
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
            "description": "A page of snapshot shares",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of snapshot shares.",
                  "additionalProperties": false,
                  "required": [
                    "snapshotShares",
                    "nextCursor"
                  ],
                  "properties": {
                    "snapshotShares": {
                      "type": "array",
                      "description": "The shares on this page.",
                      "items": {
                        "x-go-type": "SnapshotShare",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Snapshot Share Schema",
                        "description": "Server-returned snapshot share: one named email address that may open one\nanalytics snapshot. Stored in `snapshot_shares`, keyed by\n(`organizationId`, `id`). The server mails the recipient a link that carries\na secret; the secret is never returned by any read and is stored only as a\ndigest. A share ends when `expiresAt` passes or `revoked` is true. Writes use\n`SnapshotSharePayload`. See docs/analytics-reports-contract.md.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "snapshotId",
                          "recipientEmail",
                          "expiresAt",
                          "revoked",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
                            },
                            "x-order": 1
                          },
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
                            "x-order": 2
                          },
                          "snapshotId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "SnapshotID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "snapshot_id"
                            },
                            "x-order": 3
                          },
                          "recipientEmail": {
                            "type": "string",
                            "format": "email",
                            "maxLength": 254,
                            "description": "The address the link was mailed to, stored lowercased. Only a person who holds the mailed link opens the share; the address is never asked of them.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "recipient_email"
                            },
                            "x-order": 4
                          },
                          "expiresAt": {
                            "description": "When the share stops opening the snapshot: always 30 days after `createdAt`, set by the server.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "expires_at"
                            },
                            "x-order": 5,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "revoked": {
                            "type": "boolean",
                            "description": "True once an organization member revoked the share. A revoked share never opens again and cannot be un-revoked; share the snapshot again instead.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "revoked"
                            },
                            "x-order": 6
                          },
                          "revokedAt": {
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "nullable": true,
                            "description": "When the share was revoked; null while it is not.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "revoked_at"
                            },
                            "x-order": 7
                          },
                          "lastOpenedAt": {
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "nullable": true,
                            "description": "When the recipient last opened the snapshot; null until it was opened.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_opened_at"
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
      },
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Share a snapshot",
        "operationId": "createSnapshotShare",
        "description": "Shares one snapshot of the session organization with one address and\nanswers the share with 201. The server mails the link to\n`recipientEmail`; the link and its secret are never part of the answer.\nA recipient already holding a live (unexpired, unrevoked) share of the\nsnapshot answers 409. A `snapshotId` that names no snapshot of the\norganization is 404. The server sets `expiresAt` to 30 days after the\nrequest; a client cannot choose it. Sharing the same snapshot with another address is a\nseparate request. Needs `BlowhornAnalyticsReports` of 2, else 403 with\n`planRequirement`. Authorization: Share analytics snapshots (Workflow\nManagement / Schedules) in the session organization, a key View Ledger\nEntries does not imply, so a token scoped only to read analytics cannot\nsend figures outside it.\n",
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
                "description": "The client-settable fields of a snapshot share. Contains no `id`, `organizationId`, `revoked`, `expiresAt` or timestamps: the server owns them.",
                "additionalProperties": false,
                "required": [
                  "snapshotId",
                  "recipientEmail"
                ],
                "properties": {
                  "snapshotId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "SnapshotID"
                  },
                  "recipientEmail": {
                    "type": "string",
                    "format": "email",
                    "maxLength": 254,
                    "description": "The address to mail the link to."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "The created share",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Snapshot Share Schema",
                  "description": "Server-returned snapshot share: one named email address that may open one\nanalytics snapshot. Stored in `snapshot_shares`, keyed by\n(`organizationId`, `id`). The server mails the recipient a link that carries\na secret; the secret is never returned by any read and is stored only as a\ndigest. A share ends when `expiresAt` passes or `revoked` is true. Writes use\n`SnapshotSharePayload`. See docs/analytics-reports-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "snapshotId",
                    "recipientEmail",
                    "expiresAt",
                    "revoked",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1
                    },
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
                      "x-order": 2
                    },
                    "snapshotId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "SnapshotID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "snapshot_id"
                      },
                      "x-order": 3
                    },
                    "recipientEmail": {
                      "type": "string",
                      "format": "email",
                      "maxLength": 254,
                      "description": "The address the link was mailed to, stored lowercased. Only a person who holds the mailed link opens the share; the address is never asked of them.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "recipient_email"
                      },
                      "x-order": 4
                    },
                    "expiresAt": {
                      "description": "When the share stops opening the snapshot: always 30 days after `createdAt`, set by the server.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "revoked": {
                      "type": "boolean",
                      "description": "True once an organization member revoked the share. A revoked share never opens again and cannot be un-revoked; share the snapshot again instead.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "revoked"
                      },
                      "x-order": 6
                    },
                    "revokedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "nullable": true,
                      "description": "When the share was revoked; null while it is not.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "revoked_at"
                      },
                      "x-order": 7
                    },
                    "lastOpenedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "nullable": true,
                      "description": "When the recipient last opened the snapshot; null until it was opened.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_opened_at"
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
            "description": "Conflict - either a live share of this snapshot to this address already exists (a plain-text body), or no organization was named and more than one qualifies (a JSON body whose `code` is `organization_selection_required`, with `choices[]`; pass one `choices[].id` as `X-Current-Orgid`). Nothing is created.",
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
              },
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
    },
    "/api/analytics/snapshot-shares/{snapshotShareId}": {
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Revoke a snapshot share",
        "operationId": "revokeSnapshotShare",
        "description": "Revokes the share: `revoked` becomes true, `revokedAt` is set, and the\nlink opens nothing from the next request. Revoking a share again answers\n200 with it unchanged. A share cannot be un-revoked. An id that names no\nshare of the session organization is 404. Authorization as\n`createSnapshotShare`.\n",
        "parameters": [
          {
            "name": "snapshotShareId",
            "in": "path",
            "required": true,
            "description": "Snapshot share ID",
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
                "description": "The one change a client makes to an existing share: revoking it.",
                "additionalProperties": false,
                "required": [
                  "revoked"
                ],
                "properties": {
                  "revoked": {
                    "type": "boolean",
                    "enum": [
                      true
                    ],
                    "description": "Must be true; a share is never un-revoked."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The revoked share",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Snapshot Share Schema",
                  "description": "Server-returned snapshot share: one named email address that may open one\nanalytics snapshot. Stored in `snapshot_shares`, keyed by\n(`organizationId`, `id`). The server mails the recipient a link that carries\na secret; the secret is never returned by any read and is stored only as a\ndigest. A share ends when `expiresAt` passes or `revoked` is true. Writes use\n`SnapshotSharePayload`. See docs/analytics-reports-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "snapshotId",
                    "recipientEmail",
                    "expiresAt",
                    "revoked",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
                      "x-order": 1
                    },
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
                      "x-order": 2
                    },
                    "snapshotId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "SnapshotID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "snapshot_id"
                      },
                      "x-order": 3
                    },
                    "recipientEmail": {
                      "type": "string",
                      "format": "email",
                      "maxLength": 254,
                      "description": "The address the link was mailed to, stored lowercased. Only a person who holds the mailed link opens the share; the address is never asked of them.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "recipient_email"
                      },
                      "x-order": 4
                    },
                    "expiresAt": {
                      "description": "When the share stops opening the snapshot: always 30 days after `createdAt`, set by the server.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "revoked": {
                      "type": "boolean",
                      "description": "True once an organization member revoked the share. A revoked share never opens again and cannot be un-revoked; share the snapshot again instead.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "revoked"
                      },
                      "x-order": 6
                    },
                    "revokedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "nullable": true,
                      "description": "When the share was revoked; null while it is not.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "revoked_at"
                      },
                      "x-order": 7
                    },
                    "lastOpenedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "nullable": true,
                      "description": "When the recipient last opened the snapshot; null until it was opened.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_opened_at"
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
    },
    "/api/analytics/shared-snapshots/{snapshotShareId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Open a shared snapshot",
        "operationId": "openSharedSnapshot",
        "security": [],
        "description": "Answers the snapshot a share names, to whoever holds the mailed link:\nno session or account is needed, so the link's secret, sent in the\n`X-Snapshot-Share-Token` header, is the only credential. The answer is a\n`SharedSnapshot`: the snapshot's period, its figures, the profile names\nand the top posts, and nothing else. Each platform and figure comes with\nthe name to show for it and how to format it (`platformDisplayName`,\n`figures`, `totalFigures`), so a page needs no name table of its own.\nIt carries no credential, run\nrecord, other period, later day, organization or recipient. A token that\ndoes not match, a share past `expiresAt`, a revoked share and an unknown\nid all answer the same 404, so the answer never says which. Each answered\nrequest sets `lastOpenedAt`. The route is rate limited by caller address\nand answers 429 past the limit.\n",
        "parameters": [
          {
            "name": "snapshotShareId",
            "in": "path",
            "required": true,
            "description": "Snapshot share ID",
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
            "name": "X-Snapshot-Share-Token",
            "in": "header",
            "required": true,
            "description": "The secret of the mailed link. It is a credential: send it in this header, never in a path or query, so it stays out of access logs.",
            "schema": {
              "type": "string",
              "minLength": 32,
              "maxLength": 256
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The shared snapshot",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body is private to the holder of the link, and a stored copy would outlive a revoked or expired share.",
                "required": true,
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "What a person holding a share's link sees of one snapshot: its period, its figures, the profile names and the top posts, and nothing else. Every platform and figure is named for display and every figure says how it is formatted, so a reader never sees a catalog key. It is its own shape, not the report document: it carries no subject, profile, organization, snapshot or revision identifier, and no credential, run record, other period, later day or recipient.",
                  "required": [
                    "grain",
                    "periodStart",
                    "periodEnd",
                    "expiresAt",
                    "subjects",
                    "totals",
                    "totalFigures"
                  ],
                  "properties": {
                    "grain": {
                      "type": "string",
                      "enum": [
                        "month",
                        "quarter"
                      ],
                      "description": "Length of the shared period."
                    },
                    "periodStart": {
                      "type": "string",
                      "format": "date",
                      "x-go-type": "core.Date",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "First day of the shared period."
                    },
                    "periodEnd": {
                      "type": "string",
                      "format": "date",
                      "x-go-type": "core.Date",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "description": "Last day of the shared period."
                    },
                    "expiresAt": {
                      "description": "When the link stops working.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "profileName": {
                      "type": "string",
                      "maxLength": 200,
                      "description": "The profile's name when the snapshot covers one profile; omitted for the workspace."
                    },
                    "subjects": {
                      "type": "array",
                      "maxItems": 200,
                      "description": "One row per subject, ordered by `platform`, then `displayName`.",
                      "items": {
                        "x-go-type": "SharedSnapshotSubject",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One subject's figures for the shared period.",
                        "required": [
                          "platform",
                          "platformDisplayName",
                          "kind",
                          "displayName",
                          "daysCovered",
                          "daysExpected",
                          "values",
                          "figures"
                        ],
                        "properties": {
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
                          "platformDisplayName": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 64,
                            "description": "The platform's name as it is written for a reader, such as LinkedIn or Hacker News: the `x-enumTitles` entry of `Platform`."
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
                            "description": "The subject's name when the snapshot was taken."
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
                            "description": "The frozen figures, keyed by the catalog's `key`. A figure not reported is absent, never zero."
                          },
                          "figures": {
                            "type": "array",
                            "maxItems": 101,
                            "description": "How to name and format the subject's figures: one entry of scope `account` per key of `values`, then one of scope `activity` for the key `topActivities` is ranked by, each read from the catalog row of the subject's platform and kind. Ordered by `scope`, then `key`. A key the catalog no longer lists has no entry.",
                            "items": {
                              "x-go-type": "SharedSnapshotFigure",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
                              "required": [
                                "key",
                                "scope",
                                "displayName",
                                "kind",
                                "unit"
                              ],
                              "properties": {
                                "key": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 64,
                                  "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
                                },
                                "scope": {
                                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                                    "name": "metric_definitionv1beta3"
                                  },
                                  "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
                                  "type": "string",
                                  "enum": [
                                    "account",
                                    "activity"
                                  ]
                                },
                                "displayName": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 512,
                                  "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
                                },
                                "kind": {
                                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                                    "name": "metric_definitionv1beta3"
                                  },
                                  "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
                                  ]
                                },
                                "unit": {
                                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                                    "name": "metric_definitionv1beta3"
                                  },
                                  "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
                                  ]
                                }
                              }
                            }
                          },
                          "topActivities": {
                            "type": "array",
                            "maxItems": 10,
                            "description": "The subject's most active posts of the period, largest `value` first.",
                            "items": {
                              "x-go-type": "analytics_reportv1beta3.AnalyticsReportActivity",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/analytics_report",
                                "name": "analytics_reportv1beta3"
                              },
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
                      }
                    },
                    "totals": {
                      "type": "array",
                      "maxItems": 1,
                      "description": "The period's figures summed across `subjects`, by the rules of `listMetricTotals`; empty when no subject contributed.",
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
                      }
                    },
                    "totalFigures": {
                      "type": "array",
                      "maxItems": 200,
                      "description": "How to name and format the figures of `totals`: one entry per key of its `values` and of its `unaddable`, each of scope `account`, ordered by `key`. Subjects of different platforms can name one key differently (`followers` is Followers on LinkedIn and Subscribers on YouTube), so an entry's `displayName` is each distinct name the subjects reporting the key give it, once, in the order of `subjects`, joined by ` / `. Its `kind` and `unit` are those of the first such subject. A key no subject's `figures` names has no entry. Empty when `totals` is empty.",
                      "items": {
                        "x-go-type": "SharedSnapshotFigure",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
                        "required": [
                          "key",
                          "scope",
                          "displayName",
                          "kind",
                          "unit"
                        ],
                        "properties": {
                          "key": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 64,
                            "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
                          },
                          "scope": {
                            "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
                            "type": "string",
                            "enum": [
                              "account",
                              "activity"
                            ]
                          },
                          "displayName": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 512,
                            "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
                          },
                          "kind": {
                            "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
                            ]
                          },
                          "unit": {
                            "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                              "name": "metric_definitionv1beta3"
                            },
                            "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
      "ShareConflict": {
        "description": "Conflict - either a live share of this snapshot to this address already exists (a plain-text body), or no organization was named and more than one qualifies (a JSON body whose `code` is `organization_selection_required`, with `choices[]`; pass one `choices[].id` as `X-Current-Orgid`). Nothing is created.",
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
          },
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
      "snapshotShareId": {
        "name": "snapshotShareId",
        "in": "path",
        "required": true,
        "description": "Snapshot share ID",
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
      "snapshotIdQuery": {
        "name": "snapshotId",
        "in": "query",
        "required": false,
        "description": "Only the shares of this snapshot.",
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
      "revoked": {
        "name": "revoked",
        "in": "query",
        "required": false,
        "description": "Only shares that are revoked (`true`) or not (`false`).",
        "schema": {
          "type": "boolean"
        }
      },
      "shareToken": {
        "name": "X-Snapshot-Share-Token",
        "in": "header",
        "required": true,
        "description": "The secret of the mailed link. It is a credential: send it in this header, never in a path or query, so it stays out of access logs.",
        "schema": {
          "type": "string",
          "minLength": 32,
          "maxLength": 256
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
      "SnapshotShare": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Snapshot Share Schema",
        "description": "Server-returned snapshot share: one named email address that may open one\nanalytics snapshot. Stored in `snapshot_shares`, keyed by\n(`organizationId`, `id`). The server mails the recipient a link that carries\na secret; the secret is never returned by any read and is stored only as a\ndigest. A share ends when `expiresAt` passes or `revoked` is true. Writes use\n`SnapshotSharePayload`. See docs/analytics-reports-contract.md.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "snapshotId",
          "recipientEmail",
          "expiresAt",
          "revoked",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id"
            },
            "x-order": 1
          },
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
            "x-order": 2
          },
          "snapshotId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "SnapshotID",
            "x-oapi-codegen-extra-tags": {
              "db": "snapshot_id"
            },
            "x-order": 3
          },
          "recipientEmail": {
            "type": "string",
            "format": "email",
            "maxLength": 254,
            "description": "The address the link was mailed to, stored lowercased. Only a person who holds the mailed link opens the share; the address is never asked of them.",
            "x-oapi-codegen-extra-tags": {
              "db": "recipient_email"
            },
            "x-order": 4
          },
          "expiresAt": {
            "description": "When the share stops opening the snapshot: always 30 days after `createdAt`, set by the server.",
            "x-oapi-codegen-extra-tags": {
              "db": "expires_at"
            },
            "x-order": 5,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "revoked": {
            "type": "boolean",
            "description": "True once an organization member revoked the share. A revoked share never opens again and cannot be un-revoked; share the snapshot again instead.",
            "x-oapi-codegen-extra-tags": {
              "db": "revoked"
            },
            "x-order": 6
          },
          "revokedAt": {
            "type": "string",
            "format": "date-time",
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "nullable": true,
            "description": "When the share was revoked; null while it is not.",
            "x-oapi-codegen-extra-tags": {
              "db": "revoked_at"
            },
            "x-order": 7
          },
          "lastOpenedAt": {
            "type": "string",
            "format": "date-time",
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "nullable": true,
            "description": "When the recipient last opened the snapshot; null until it was opened.",
            "x-oapi-codegen-extra-tags": {
              "db": "last_opened_at"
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
      "SnapshotSharePayload": {
        "type": "object",
        "description": "The client-settable fields of a snapshot share. Contains no `id`, `organizationId`, `revoked`, `expiresAt` or timestamps: the server owns them.",
        "additionalProperties": false,
        "required": [
          "snapshotId",
          "recipientEmail"
        ],
        "properties": {
          "snapshotId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "SnapshotID"
          },
          "recipientEmail": {
            "type": "string",
            "format": "email",
            "maxLength": 254,
            "description": "The address to mail the link to."
          }
        }
      },
      "SnapshotShareRevokePayload": {
        "type": "object",
        "description": "The one change a client makes to an existing share: revoking it.",
        "additionalProperties": false,
        "required": [
          "revoked"
        ],
        "properties": {
          "revoked": {
            "type": "boolean",
            "enum": [
              true
            ],
            "description": "Must be true; a share is never un-revoked."
          }
        }
      },
      "SnapshotSharePage": {
        "type": "object",
        "description": "One cursor page of snapshot shares.",
        "additionalProperties": false,
        "required": [
          "snapshotShares",
          "nextCursor"
        ],
        "properties": {
          "snapshotShares": {
            "type": "array",
            "description": "The shares on this page.",
            "items": {
              "x-go-type": "SnapshotShare",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Snapshot Share Schema",
              "description": "Server-returned snapshot share: one named email address that may open one\nanalytics snapshot. Stored in `snapshot_shares`, keyed by\n(`organizationId`, `id`). The server mails the recipient a link that carries\na secret; the secret is never returned by any read and is stored only as a\ndigest. A share ends when `expiresAt` passes or `revoked` is true. Writes use\n`SnapshotSharePayload`. See docs/analytics-reports-contract.md.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "snapshotId",
                "recipientEmail",
                "expiresAt",
                "revoked",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
                  },
                  "x-order": 1
                },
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
                  "x-order": 2
                },
                "snapshotId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "SnapshotID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "snapshot_id"
                  },
                  "x-order": 3
                },
                "recipientEmail": {
                  "type": "string",
                  "format": "email",
                  "maxLength": 254,
                  "description": "The address the link was mailed to, stored lowercased. Only a person who holds the mailed link opens the share; the address is never asked of them.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "recipient_email"
                  },
                  "x-order": 4
                },
                "expiresAt": {
                  "description": "When the share stops opening the snapshot: always 30 days after `createdAt`, set by the server.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "expires_at"
                  },
                  "x-order": 5,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "revoked": {
                  "type": "boolean",
                  "description": "True once an organization member revoked the share. A revoked share never opens again and cannot be un-revoked; share the snapshot again instead.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "revoked"
                  },
                  "x-order": 6
                },
                "revokedAt": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "nullable": true,
                  "description": "When the share was revoked; null while it is not.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "revoked_at"
                  },
                  "x-order": 7
                },
                "lastOpenedAt": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "nullable": true,
                  "description": "When the recipient last opened the snapshot; null until it was opened.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_opened_at"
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
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
          }
        }
      },
      "SharedSnapshot": {
        "type": "object",
        "additionalProperties": false,
        "description": "What a person holding a share's link sees of one snapshot: its period, its figures, the profile names and the top posts, and nothing else. Every platform and figure is named for display and every figure says how it is formatted, so a reader never sees a catalog key. It is its own shape, not the report document: it carries no subject, profile, organization, snapshot or revision identifier, and no credential, run record, other period, later day or recipient.",
        "required": [
          "grain",
          "periodStart",
          "periodEnd",
          "expiresAt",
          "subjects",
          "totals",
          "totalFigures"
        ],
        "properties": {
          "grain": {
            "type": "string",
            "enum": [
              "month",
              "quarter"
            ],
            "description": "Length of the shared period."
          },
          "periodStart": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "First day of the shared period."
          },
          "periodEnd": {
            "type": "string",
            "format": "date",
            "x-go-type": "core.Date",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Last day of the shared period."
          },
          "expiresAt": {
            "description": "When the link stops working.",
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "profileName": {
            "type": "string",
            "maxLength": 200,
            "description": "The profile's name when the snapshot covers one profile; omitted for the workspace."
          },
          "subjects": {
            "type": "array",
            "maxItems": 200,
            "description": "One row per subject, ordered by `platform`, then `displayName`.",
            "items": {
              "x-go-type": "SharedSnapshotSubject",
              "type": "object",
              "additionalProperties": false,
              "description": "One subject's figures for the shared period.",
              "required": [
                "platform",
                "platformDisplayName",
                "kind",
                "displayName",
                "daysCovered",
                "daysExpected",
                "values",
                "figures"
              ],
              "properties": {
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
                "platformDisplayName": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "The platform's name as it is written for a reader, such as LinkedIn or Hacker News: the `x-enumTitles` entry of `Platform`."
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
                  "description": "The subject's name when the snapshot was taken."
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
                  "description": "The frozen figures, keyed by the catalog's `key`. A figure not reported is absent, never zero."
                },
                "figures": {
                  "type": "array",
                  "maxItems": 101,
                  "description": "How to name and format the subject's figures: one entry of scope `account` per key of `values`, then one of scope `activity` for the key `topActivities` is ranked by, each read from the catalog row of the subject's platform and kind. Ordered by `scope`, then `key`. A key the catalog no longer lists has no entry.",
                  "items": {
                    "x-go-type": "SharedSnapshotFigure",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
                    "required": [
                      "key",
                      "scope",
                      "displayName",
                      "kind",
                      "unit"
                    ],
                    "properties": {
                      "key": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 64,
                        "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
                      },
                      "scope": {
                        "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                          "name": "metric_definitionv1beta3"
                        },
                        "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
                        "type": "string",
                        "enum": [
                          "account",
                          "activity"
                        ]
                      },
                      "displayName": {
                        "type": "string",
                        "minLength": 1,
                        "maxLength": 512,
                        "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
                      },
                      "kind": {
                        "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                          "name": "metric_definitionv1beta3"
                        },
                        "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
                        ]
                      },
                      "unit": {
                        "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                          "name": "metric_definitionv1beta3"
                        },
                        "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
                        ]
                      }
                    }
                  }
                },
                "topActivities": {
                  "type": "array",
                  "maxItems": 10,
                  "description": "The subject's most active posts of the period, largest `value` first.",
                  "items": {
                    "x-go-type": "analytics_reportv1beta3.AnalyticsReportActivity",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/analytics_report",
                      "name": "analytics_reportv1beta3"
                    },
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
            }
          },
          "totals": {
            "type": "array",
            "maxItems": 1,
            "description": "The period's figures summed across `subjects`, by the rules of `listMetricTotals`; empty when no subject contributed.",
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
            }
          },
          "totalFigures": {
            "type": "array",
            "maxItems": 200,
            "description": "How to name and format the figures of `totals`: one entry per key of its `values` and of its `unaddable`, each of scope `account`, ordered by `key`. Subjects of different platforms can name one key differently (`followers` is Followers on LinkedIn and Subscribers on YouTube), so an entry's `displayName` is each distinct name the subjects reporting the key give it, once, in the order of `subjects`, joined by ` / `. Its `kind` and `unit` are those of the first such subject. A key no subject's `figures` names has no entry. Empty when `totals` is empty.",
            "items": {
              "x-go-type": "SharedSnapshotFigure",
              "type": "object",
              "additionalProperties": false,
              "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
              "required": [
                "key",
                "scope",
                "displayName",
                "kind",
                "unit"
              ],
              "properties": {
                "key": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
                },
                "scope": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
                  "type": "string",
                  "enum": [
                    "account",
                    "activity"
                  ]
                },
                "displayName": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
                },
                "kind": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
                  ]
                },
                "unit": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
                  ]
                }
              }
            }
          }
        }
      },
      "SharedSnapshotFigure": {
        "type": "object",
        "additionalProperties": false,
        "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
        "required": [
          "key",
          "scope",
          "displayName",
          "kind",
          "unit"
        ],
        "properties": {
          "key": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
          },
          "scope": {
            "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
            "type": "string",
            "enum": [
              "account",
              "activity"
            ]
          },
          "displayName": {
            "type": "string",
            "minLength": 1,
            "maxLength": 512,
            "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
          },
          "kind": {
            "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
            ]
          },
          "unit": {
            "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
              "name": "metric_definitionv1beta3"
            },
            "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
            ]
          }
        }
      },
      "SharedSnapshotSubject": {
        "type": "object",
        "additionalProperties": false,
        "description": "One subject's figures for the shared period.",
        "required": [
          "platform",
          "platformDisplayName",
          "kind",
          "displayName",
          "daysCovered",
          "daysExpected",
          "values",
          "figures"
        ],
        "properties": {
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
          "platformDisplayName": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64,
            "description": "The platform's name as it is written for a reader, such as LinkedIn or Hacker News: the `x-enumTitles` entry of `Platform`."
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
            "description": "The subject's name when the snapshot was taken."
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
            "description": "The frozen figures, keyed by the catalog's `key`. A figure not reported is absent, never zero."
          },
          "figures": {
            "type": "array",
            "maxItems": 101,
            "description": "How to name and format the subject's figures: one entry of scope `account` per key of `values`, then one of scope `activity` for the key `topActivities` is ranked by, each read from the catalog row of the subject's platform and kind. Ordered by `scope`, then `key`. A key the catalog no longer lists has no entry.",
            "items": {
              "x-go-type": "SharedSnapshotFigure",
              "type": "object",
              "additionalProperties": false,
              "description": "How to show one figure of a shared snapshot: its name and how its value is formatted, read from the figure catalog (`metric_definition`) so the reader never sees the catalog key.",
              "required": [
                "key",
                "scope",
                "displayName",
                "kind",
                "unit"
              ],
              "properties": {
                "key": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "The catalog key the entry describes: a key of `values` when `scope` is `account`, the `key` of `topActivities` when it is `activity`."
                },
                "scope": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionScope",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "`account` for a figure of the subject, `activity` for the figure its top posts are ranked by. One key can be both, as two entries.",
                  "type": "string",
                  "enum": [
                    "account",
                    "activity"
                  ]
                },
                "displayName": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 512,
                  "description": "The name to show for the figure: the catalog row's `platformName` for the subject's platform and kind, such as Followers or Engagement rate."
                },
                "kind": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionKind",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How the figure combines, so how its value reads for the period: `flow` is the amount over the period, `stock` the level at its end, `cumulative` a running total at its latest reading, `window` a figure the platform measured over a span.",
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
                  ]
                },
                "unit": {
                  "x-go-type": "metric_definitionv1beta3.MetricDefinitionUnit",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/metric_definition",
                    "name": "metric_definitionv1beta3"
                  },
                  "description": "How to format the value: `count` is a whole number, `ratio` a fraction shown as a percentage (0.05 is 5%), `minutes` and `seconds` a duration.",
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
                  ]
                }
              }
            }
          },
          "topActivities": {
            "type": "array",
            "maxItems": 10,
            "description": "The subject's most active posts of the period, largest `value` first.",
            "items": {
              "x-go-type": "analytics_reportv1beta3.AnalyticsReportActivity",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/analytics_report",
                "name": "analytics_reportv1beta3"
              },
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
      }
    }
  }
};

export default SnapshotShareSchema;
