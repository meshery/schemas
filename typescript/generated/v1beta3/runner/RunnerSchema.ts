/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const RunnerSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Runner",
    "description": "OpenAPI schema for the hosted runner: a process of the account (not a\nclient computer) that takes due schedules and runs them. It is\nadditive and generic: it names no platform and no product. Which actions\nand platforms may run hosted is decided by the Blowhorn routes registry,\nwhich the account server reads to resolve a default placement and the\nrunner and the client enforce; nothing here lists them.\n\nA member's runner connection, one per member and organization, is made\nby `createRunnerConnection` (the member's consent), or by the server\nitself when the member connects a credential for an API method, or, for a\ncredential already connected, when account runs start for the\norganization, and never for a member who deleted theirs (only\n`createRunnerConnection` brings it back). Account runs start for an\norganization each time hosted runs become available to it: the switch\nturned back on, or the plan starting to grant a hosted feature. The member\nwithdraws by deleting it (`deleteRunnerConnection`). Create and delete are idempotent. Generic\nconnection registration never creates or deletes this kind. The hosted runner itself calls one internal operation,\n`takeRunnerRuns`, to take due schedules and receive a short-lived run\ntoken for each; the token's claims are `RunnerRunTokenClaims`. Taking is\nsafe to repeat: while a lease holds, asking again returns the same run\nand token scope, never a second run.\nSee docs/hosted-runner-contract.md.\n",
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
      "name": "runners",
      "description": "Operations related to hosted runner connections and the runs a hosted runner takes."
    }
  ],
  "paths": {
    "/api/runner-connections": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runners"
        ],
        "summary": "Consent to hosted runs",
        "operationId": "createRunnerConnection",
        "description": "Creates the caller's runner connection (kind `runner`) in the organization the session acts in, which is the member's consent to run their schedules on a hosted runner. The server assigns every field (the organization from `X-Current-Orgid`, then the caller's selected organization; the owner from the session), so there is no request body. A member has at most one runner connection per organization: the first call answers `201` with the new connection and a repeat answers `200` with that same connection and changes nothing, whatever the plan or the organization's switch has become since: the checks below apply only to creating a connection. The caller must be a live member of the organization, else `404`, as for an unknown organization. To create one, the organization's plan must grant `HostedSending` or `HostedReadings`, else `403` with a `planRequirement`; an organization that turned hosted runs off (`preferences.hostedRuns.enabled` false) answers `409` and nothing is created. A client creates a runner connection only with this operation and deletes one only with `deleteRunnerConnection`; `registerConnection` refuses the kind with `409`. The server also makes the connection itself, with no operation and no body, when the member connects a credential for an API method, or, for a credential already connected, when account runs start for the organization (each time hosted runs become available to it: the switch turned back on, or the plan starting to grant a hosted feature). It never makes one for a member who deleted theirs; only this operation brings it back. That path applies the same plan and switch checks as this operation and is idempotent the same way: a member who already has one keeps it, and one whose plan or organization switch refuses it gets none and is not told, since the credential connect itself succeeds. Connecting a credential is not itself consent to anything beyond the member's own schedules.",
        "parameters": [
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
            "description": "The caller already had a runner connection in the organization; it is returned unchanged.",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Runner Connection Schema",
                  "description": "A member's hosted runner connection: the one connection (kind `runner`) a\nhosted runner acts through for one member in one organization. It is the\nholder of the claims the hosted runner takes on the member's schedules and\nthe connection a run token names. A member has at most one per\norganization. A client creates it only with `createRunnerConnection` and\ndeletes it only with `deleteRunnerConnection`; the server also creates it\nwhen the member connects a credential for an API method, or when account\nruns start for the organization (hosted runs become available to it again) and\nthe credential is already connected, never for a member who deleted theirs.\nGeneric connection registration, update and delete refuse the kind `runner`\n(see docs/hosted-runner-contract.md). Having it lets the member's `account`\nschedules run in the account; deleting it withdraws that, and their\nschedules run on a client computer again. It carries no secret and no credential.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "ownerId",
                    "kind",
                    "name",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated ID of the runner connection (`connections.id`).",
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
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
                    "ownerId": {
                      "description": "ID of the member the runner connection acts for. Server-set from the session.",
                      "x-go-name": "OwnerID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "kind": {
                      "type": "string",
                      "description": "Always `runner`, the kind reserved for hosted runner connections.",
                      "enum": [
                        "runner"
                      ],
                      "default": "runner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Server-assigned display name.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "createdAt": {
                      "description": "Time the member consented, which is when the connection was created.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 6,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Time the connection last changed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 8
                    }
                  }
                }
              }
            }
          },
          "201": {
            "description": "Runner connection created.",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Runner Connection Schema",
                  "description": "A member's hosted runner connection: the one connection (kind `runner`) a\nhosted runner acts through for one member in one organization. It is the\nholder of the claims the hosted runner takes on the member's schedules and\nthe connection a run token names. A member has at most one per\norganization. A client creates it only with `createRunnerConnection` and\ndeletes it only with `deleteRunnerConnection`; the server also creates it\nwhen the member connects a credential for an API method, or when account\nruns start for the organization (hosted runs become available to it again) and\nthe credential is already connected, never for a member who deleted theirs.\nGeneric connection registration, update and delete refuse the kind `runner`\n(see docs/hosted-runner-contract.md). Having it lets the member's `account`\nschedules run in the account; deleting it withdraws that, and their\nschedules run on a client computer again. It carries no secret and no credential.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "ownerId",
                    "kind",
                    "name",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated ID of the runner connection (`connections.id`).",
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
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
                    "ownerId": {
                      "description": "ID of the member the runner connection acts for. Server-set from the session.",
                      "x-go-name": "OwnerID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "kind": {
                      "type": "string",
                      "description": "Always `runner`, the kind reserved for hosted runner connections.",
                      "enum": [
                        "runner"
                      ],
                      "default": "runner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Server-assigned display name.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "createdAt": {
                      "description": "Time the member consented, which is when the connection was created.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 6,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Time the connection last changed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 8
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
            "description": "Conflict",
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
    "/api/runner-connections/{connectionId}": {
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runners"
        ],
        "summary": "Withdraw consent to hosted runs",
        "operationId": "deleteRunnerConnection",
        "description": "Deletes the caller's own runner connection, which withdraws the member's consent: a claim the hosted runner holds on the member's schedules ends as `expired` and the schedule keeps its `nextRunAt`, no run token for it is honored again, and the member's schedules run on a client computer from then on. When its run token is refused the runner stops at its next call. A computer may claim the occurrence at once, with no wait for the lease end. The call is idempotent: it answers `204` and changes nothing when the caller's own runner connection is already deleted, so deleting twice is safe. An ID that is unknown or is not the caller's own runner connection answers `404`, the same for both, so a response never discloses another member's connection. `deleteConnection` in turn refuses a runner connection with `409`.",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "ID of the runner connection.",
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
          "204": {
            "description": "The caller's own runner connection is deleted, now or earlier."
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
    },
    "/api/runner-runs/take": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runners"
        ],
        "summary": "Take due runs for a hosted runner",
        "operationId": "takeRunnerRuns",
        "security": [
          {
            "runnerSecret": []
          }
        ],
        "description": "Internal: the hosted runner calls it, over an internal port the public ingress does not route, authenticated by the deployment secret (`runnerSecret`) and no member session. It takes up to `limit` due, unclaimed schedules and, for each, takes the claim for the owning member's runner connection and mints a run token. A schedule is taken only when all of these hold: its `placement` is `account` (a `computer` schedule is never taken); it is due and unclaimed; the owner holds a live runner connection in the schedule's organization and is still a live member of it holding the key to run the action (checked on every take, so a removed member's schedules are skipped); the organization's `preferences.hostedRuns` is not off; the plan grants `HostedSending` (for an action that sends) or `HostedReadings` (for the analytics action); the organization is under `HostedSendsPerDay` (sends only; readings are never counted against it) and `HostedRunsAtOnce`; the schedule is enabled, not paused and not stopped by the organization. A schedule that fails any of these is left for a client computer, which covers a `account` schedule once it is `fallbackWaitMinutes` past due, or at its due time when no hosted runner could take it: the organization's `hostedRuns` switch is off, the owner has no live runner connection, the plan does not grant the feature for the action, or a daily or at-once cap is spent. The account server reads the Blowhorn routes registry only to resolve a default placement, at creation and, for a stored `account`, on an update that changes `action` or `params.platform` and sends no `placement`, and holds no list of platforms in the schema; an explicit `account` is kept as set at creation, the client never sets it on an action the registry does not allow, and the runner, as the guard for a registry that differs, drops a taken run its registry refuses without releasing it: the lease expires, a take skips the schedule until then, and once the lease has ended only a client computer takes it: a hosted take never takes again a run whose hosted lease ended unreleased. A take that ended without a recorded send attempt, that is with no `pending-send` entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection), is not counted toward `HostedSendsPerDay`. The claim is taken inside this operation with no member session, for the owner's runner connection; `createClaim` never takes a claim for a runner connection. Taking is safe to repeat. The lease lasts `leaseSeconds` (at most 1800). While a lease taken by `holder` holds, taking again with the same `holder` returns the same runs with the same claim and the same token scope (`claims`), never a second run or a second claim for a schedule it already holds; the token string may be reissued with those claims. Schedules that have become due since are still taken in the same call, up to `limit`. Taking again never extends the lease or the token's `expiresAt`: the answer keeps the original `leaseExpiresAt`, whatever `leaseSeconds` the repeat asks for, so a run cannot be kept past its first lease by re-taking it. Turning the organization's `hostedRuns` switch off ends its live hosted claims (each becomes `expired`, and the schedule keeps its `nextRunAt`) and refuses their run tokens at once, so a repeat take does not return those runs. When its run token is refused the runner stops at its next call. A computer may claim the occurrence at once, with no wait for the lease end. The pending-send claim rules (`claimLedgerEntry`, `getLedgerEntry`, `send not confirmed`) are in the hosted runner contract (docs/hosted-runner-contract.md) and apply to a hosted runner as to any taker. Each attempt keys on the due time it was taken at (the schedule's `nextRunAt` when claimed, which a lease expiry does not move, so a computer covering the same attempt derives the same key). When the platform refused every send of the run and none is unconfirmed or confirmed sent, the writer records that outcome on each entry and releases `failed`, and a retry with retries left, due again at its new `nextRunAt`, sends under its own new key; when any send of the run was confirmed sent, has a lost answer or finds a pending entry, the whole run releases `completed`, whatever else was refused, with `outcomeEventId` naming its run event that reports `send not confirmed` where one is unconfirmed, so nothing retries and the refused or unconfirmed sends wait for the next occurrence. A different `holder` is never given a schedule whose lease holds. An empty `runs` means nothing is due. The answer never carries a credential.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "Body of takeRunnerRuns: who is taking and how much. `holder` names the runner process taking, and an unchanged `holder` is what makes a repeat return the same runs.",
                "required": [
                  "holder"
                ],
                "properties": {
                  "holder": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 255,
                    "description": "Stable name of the taking runner process, such as its pod name. Not a secret."
                  },
                  "limit": {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 50,
                    "default": 1,
                    "description": "The most runs to take in this call."
                  },
                  "leaseSeconds": {
                    "type": "integer",
                    "minimum": 60,
                    "maximum": 1800,
                    "default": 1800,
                    "description": "How long the lease on each taken run lasts, and the longest its run token lives. Never more than 30 minutes."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The runs taken, possibly none.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The answer of takeRunnerRuns.",
                  "required": [
                    "runs"
                  ],
                  "properties": {
                    "runs": {
                      "type": "array",
                      "description": "The runs taken; empty when nothing is due.",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One schedule a hosted runner took, with the claim it holds and the run token to act with.",
                        "required": [
                          "schedule",
                          "claimId",
                          "leaseExpiresAt",
                          "token",
                          "claims"
                        ],
                        "properties": {
                          "schedule": {
                            "x-go-type": "schedulev1beta3.Schedule",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/schedule",
                              "name": "schedulev1beta3"
                            },
                            "description": "The schedule taken, as the schedule construct reads it.",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Schedule Schema",
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "organizationId",
                              "name",
                              "action",
                              "enabled",
                              "timezone",
                              "status",
                              "retryCount",
                              "maxRetries",
                              "visibility",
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
                                "readOnly": true,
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
                                "readOnly": true,
                                "x-go-name": "OrganizationID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "organization_id"
                                },
                                "x-order": 2
                              },
                              "workspaceId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "workspace_id",
                                  "json": "workspaceId,omitempty"
                                },
                                "x-order": 3
                              },
                              "createdBy": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "readOnly": true,
                                "x-go-name": "CreatedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "owner"
                                },
                                "x-order": 4
                              },
                              "name": {
                                "type": "string",
                                "description": "Human-readable name for the schedule.",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name"
                                },
                                "x-order": 5
                              },
                              "action": {
                                "type": "string",
                                "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "action"
                                },
                                "x-order": 6
                              },
                              "targetType": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "target_type",
                                  "json": "targetType,omitempty"
                                },
                                "x-order": 7,
                                "type": "string",
                                "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                                "pattern": "^[a-z][a-z0-9_]*$",
                                "minLength": 1,
                                "maxLength": 64
                              },
                              "targetId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "TargetID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "target_id",
                                  "json": "targetId,omitempty"
                                },
                                "x-order": 8
                              },
                              "params": {
                                "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                                "x-go-type": "core.Map",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "params"
                                },
                                "x-order": 9,
                                "type": "object",
                                "required": [
                                  "rowNumber"
                                ],
                                "properties": {
                                  "rowNumber": {
                                    "type": "integer",
                                    "format": "int64",
                                    "minimum": 1,
                                    "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                                    "x-order": 1
                                  },
                                  "profile": {
                                    "type": "string",
                                    "description": "Name of the publishing profile the action runs as.",
                                    "minLength": 1,
                                    "maxLength": 255,
                                    "x-order": 2
                                  },
                                  "platform": {
                                    "x-order": 3,
                                    "type": "string",
                                    "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                                    "enum": [
                                      "all",
                                      "bluesky",
                                      "github",
                                      "hn",
                                      "layer5",
                                      "linkedin",
                                      "meshery",
                                      "reddit",
                                      "slack",
                                      "x",
                                      "youtube",
                                      "tiktok"
                                    ],
                                    "x-enum-varnames": [
                                      "SchedulePlatformAll",
                                      "SchedulePlatformBluesky",
                                      "SchedulePlatformGithub",
                                      "SchedulePlatformHn",
                                      "SchedulePlatformLayer5",
                                      "SchedulePlatformLinkedin",
                                      "SchedulePlatformMeshery",
                                      "SchedulePlatformReddit",
                                      "SchedulePlatformSlack",
                                      "SchedulePlatformX",
                                      "SchedulePlatformYoutube",
                                      "SchedulePlatformTiktok"
                                    ]
                                  },
                                  "driverMode": {
                                    "x-order": 4,
                                    "type": "string",
                                    "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                                    "enum": [
                                      "default",
                                      "extension",
                                      "extension-classic",
                                      "extension-background",
                                      "cdp",
                                      "persistent"
                                    ],
                                    "x-enum-varnames": [
                                      "ScheduleDriverModeDefault",
                                      "ScheduleDriverModeExtension",
                                      "ScheduleDriverModeExtensionClassic",
                                      "ScheduleDriverModeExtensionBackground",
                                      "ScheduleDriverModeCdp",
                                      "ScheduleDriverModePersistent"
                                    ]
                                  },
                                  "args": {
                                    "x-order": 5,
                                    "type": "object",
                                    "additionalProperties": false,
                                    "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                                    "properties": {
                                      "target": {
                                        "type": "string",
                                        "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`, the YouTube channels for `subscribe`.",
                                        "minLength": 1,
                                        "maxLength": 2048
                                      },
                                      "amplify": {
                                        "type": "string",
                                        "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                                        "minLength": 1,
                                        "maxLength": 2048
                                      },
                                      "message": {
                                        "type": "string",
                                        "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                                        "minLength": 1,
                                        "maxLength": 10000
                                      },
                                      "page": {
                                        "type": "string",
                                        "description": "The page `invite` invites connections to follow.",
                                        "minLength": 1,
                                        "maxLength": 2048
                                      },
                                      "source": {
                                        "type": "string",
                                        "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                                        "minLength": 1,
                                        "maxLength": 255
                                      },
                                      "limit": {
                                        "type": "integer",
                                        "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                                        "minimum": 0
                                      },
                                      "olderThan": {
                                        "type": "integer",
                                        "description": "For `withdraw`, the age in days an invitation must exceed.",
                                        "minimum": 0
                                      },
                                      "lookback": {
                                        "type": "integer",
                                        "description": "For `analytics`, how many days back to collect.",
                                        "minimum": 0
                                      },
                                      "sample": {
                                        "type": "integer",
                                        "description": "How many roster entries `connect` or `reconcile` samples.",
                                        "minimum": 0
                                      },
                                      "apply": {
                                        "type": "boolean",
                                        "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                                      },
                                      "reconcile": {
                                        "type": "boolean",
                                        "description": "For `connect`, reconcile the roster first."
                                      },
                                      "connections": {
                                        "type": "string",
                                        "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                                        "minLength": 1,
                                        "maxLength": 255,
                                        "pattern": "^[^/\\\\.][^/\\\\]*$"
                                      },
                                      "exclude": {
                                        "type": "string",
                                        "description": "Comma-separated accounts or items the run leaves alone.",
                                        "minLength": 1,
                                        "maxLength": 2048
                                      },
                                      "headless": {
                                        "type": "boolean",
                                        "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                                      },
                                      "verbose": {
                                        "type": "boolean",
                                        "description": "Write a detailed run log."
                                      },
                                      "recordProof": {
                                        "type": "string",
                                        "description": "Whether a run of a browser action keeps proof: a video of the tab\nthe posting client drives, from the run's first action to its end.\nLeft out, the client uses the profile's own default; a value here\nwins over that default for this schedule's runs. Accepted by the\nactions that drive a browser to act on a platform (`post`, `invite`,\n`connect`, `accept`, `withdraw`, `follow` and `comment`); any other\naction refuses it with 400. The video stays on the computer that ran\nthe schedule.\n",
                                        "enum": [
                                          "never",
                                          "on_failure",
                                          "always"
                                        ],
                                        "x-enum-varnames": [
                                          "ScheduleRecordProofNever",
                                          "ScheduleRecordProofOnFailure",
                                          "ScheduleRecordProofAlways"
                                        ],
                                        "x-enumDescriptions": {
                                          "never": "Keep no video.",
                                          "on_failure": "Keep the video only when the run fails.",
                                          "always": "Keep the video of every run."
                                        }
                                      },
                                      "query": {
                                        "type": "string",
                                        "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                                        "minLength": 1,
                                        "maxLength": 2048
                                      },
                                      "subreddit": {
                                        "type": "string",
                                        "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                                        "minLength": 1,
                                        "maxLength": 255
                                      },
                                      "sort": {
                                        "type": "string",
                                        "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                                        "enum": [
                                          "top",
                                          "latest"
                                        ],
                                        "x-enum-varnames": [
                                          "ScheduleWatchSortTop",
                                          "ScheduleWatchSortLatest"
                                        ]
                                      },
                                      "window": {
                                        "type": "string",
                                        "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                                        "enum": [
                                          "hour",
                                          "day",
                                          "week",
                                          "month",
                                          "year",
                                          "all"
                                        ],
                                        "x-enum-varnames": [
                                          "ScheduleWatchWindowHour",
                                          "ScheduleWatchWindowDay",
                                          "ScheduleWatchWindowWeek",
                                          "ScheduleWatchWindowMonth",
                                          "ScheduleWatchWindowYear",
                                          "ScheduleWatchWindowAll"
                                        ]
                                      },
                                      "redditConsent": {
                                        "type": "boolean",
                                        "deprecated": true,
                                        "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                                      }
                                    }
                                  },
                                  "heldMaxRetries": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                                    "x-order": 6
                                  }
                                }
                              },
                              "enabled": {
                                "type": "boolean",
                                "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                                "default": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "enabled"
                                },
                                "x-order": 10
                              },
                              "runAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the schedule first becomes due.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "run_at"
                                },
                                "x-order": 11
                              },
                              "nextRunAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Next time the schedule becomes due. Null when it is never due again.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "next_run"
                                },
                                "x-order": 12
                              },
                              "recurrence": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "recurrence"
                                },
                                "x-order": 13,
                                "type": "string",
                                "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                                "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                                "maxLength": 255,
                                "default": ""
                              },
                              "timezone": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "timezone"
                                },
                                "x-order": 14,
                                "type": "string",
                                "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                                "minLength": 1,
                                "maxLength": 64,
                                "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                                "default": "UTC"
                              },
                              "status": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "status"
                                },
                                "x-order": 15,
                                "type": "string",
                                "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                                "enum": [
                                  "pending",
                                  "scheduled",
                                  "assigned",
                                  "claimed",
                                  "running",
                                  "retrying",
                                  "completed",
                                  "failed",
                                  "cancelled"
                                ],
                                "x-enum-varnames": [
                                  "Pending",
                                  "Scheduled",
                                  "Assigned",
                                  "Claimed",
                                  "Running",
                                  "Retrying",
                                  "Completed",
                                  "Failed",
                                  "Cancelled"
                                ]
                              },
                              "retryCount": {
                                "type": "integer",
                                "description": "Attempts already retried for the current run.",
                                "minimum": 0,
                                "default": 0,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retry_count"
                                },
                                "x-order": 16
                              },
                              "maxRetries": {
                                "type": "integer",
                                "description": "Maximum retries before the run is marked failed.",
                                "minimum": 0,
                                "default": 0,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "max_retries"
                                },
                                "x-order": 17
                              },
                              "retryDelayMinutes": {
                                "type": "integer",
                                "description": "Minutes to wait before a retry becomes due.",
                                "minimum": 0,
                                "default": 0,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retry_delay_minutes"
                                },
                                "x-order": 18
                              },
                              "lastRunAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                                "nullable": true,
                                "readOnly": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "last_run"
                                },
                                "x-order": 19
                              },
                              "lastError": {
                                "type": "string",
                                "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                                "maxLength": 5000,
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "last_error"
                                },
                                "x-order": 20
                              },
                              "claim": {
                                "x-go-type": "*claimv1beta3.Claim",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/claim",
                                  "name": "claimv1beta3"
                                },
                                "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "-",
                                  "json": "claim,omitempty"
                                },
                                "x-order": 21,
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Claim Schema",
                                "type": "object",
                                "additionalProperties": false,
                                "required": [
                                  "id",
                                  "organizationId",
                                  "resourceType",
                                  "resourceId",
                                  "status",
                                  "claimedAt",
                                  "expiresAt",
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
                                  "resourceType": {
                                    "type": "string",
                                    "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                                    "minLength": 1,
                                    "maxLength": 64,
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "resource_type"
                                    },
                                    "x-order": 3
                                  },
                                  "resourceId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "resource_id"
                                    },
                                    "x-order": 4
                                  },
                                  "claimantConnectionId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-go-name": "ClaimantConnectionID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "claimant_connection_id",
                                      "json": "claimantConnectionId,omitempty"
                                    },
                                    "x-order": 5
                                  },
                                  "claimantUserId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-go-name": "ClaimantUserID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "claimant_user_id",
                                      "json": "claimantUserId,omitempty"
                                    },
                                    "x-order": 6
                                  },
                                  "status": {
                                    "type": "string",
                                    "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                                    "enum": [
                                      "active",
                                      "released",
                                      "expired"
                                    ],
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "status"
                                    },
                                    "x-order": 7
                                  },
                                  "claimedAt": {
                                    "description": "Time the claim was taken.",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "claimed_at"
                                    },
                                    "x-order": 8,
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  },
                                  "expiresAt": {
                                    "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "expires_at"
                                    },
                                    "x-order": 9,
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  },
                                  "renewedAt": {
                                    "type": "string",
                                    "format": "date-time",
                                    "description": "Time of the last renewal. Null until the claim is first renewed.",
                                    "nullable": true,
                                    "x-go-type": "core.NullTime",
                                    "x-go-type-import": {
                                      "path": "github.com/meshery/schemas/models/core",
                                      "name": "core"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "renewed_at"
                                    },
                                    "x-order": 10
                                  },
                                  "releasedAt": {
                                    "type": "string",
                                    "format": "date-time",
                                    "description": "Time the claim was released. Null while the claim is active or after it expired.",
                                    "nullable": true,
                                    "x-go-type": "core.NullTime",
                                    "x-go-type-import": {
                                      "path": "github.com/meshery/schemas/models/core",
                                      "name": "core"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "released_at"
                                    },
                                    "x-order": 11
                                  },
                                  "outcome": {
                                    "type": "string",
                                    "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                                    "enum": [
                                      "completed",
                                      "failed",
                                      "cancelled"
                                    ],
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "outcome",
                                      "json": "outcome,omitempty"
                                    },
                                    "x-order": 12
                                  },
                                  "outcomeError": {
                                    "type": "string",
                                    "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                                    "maxLength": 5000,
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "outcome_error",
                                      "json": "outcomeError,omitempty"
                                    },
                                    "x-order": 13
                                  },
                                  "outcomeEventId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-go-name": "OutcomeEventID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "outcome_event_id",
                                      "json": "outcomeEventId,omitempty"
                                    },
                                    "x-order": 14
                                  },
                                  "releasedBy": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-go-name": "ReleasedBy",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "released_by",
                                      "json": "releasedBy,omitempty"
                                    },
                                    "x-order": 15
                                  },
                                  "createdAt": {
                                    "description": "Timestamp of claim creation.",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "created_at"
                                    },
                                    "x-order": 16,
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  },
                                  "updatedAt": {
                                    "description": "Timestamp of last claim modification.",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "updated_at"
                                    },
                                    "x-order": 17,
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  }
                                }
                              },
                              "pausedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                                "nullable": true,
                                "readOnly": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "paused_at"
                                },
                                "x-order": 22
                              },
                              "pausedBy": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "paused_by",
                                  "json": "pausedBy,omitempty"
                                },
                                "x-order": 23
                              },
                              "pauseReason": {
                                "type": "string",
                                "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                                "maxLength": 1000,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "pause_reason"
                                },
                                "x-order": 24
                              },
                              "createdAt": {
                                "description": "Timestamp of schedule creation.",
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at"
                                },
                                "x-order": 25,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp of last schedule modification.",
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at"
                                },
                                "x-order": 26,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deletedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                                "nullable": true,
                                "readOnly": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "deleted_at"
                                },
                                "x-order": 27
                              },
                              "posture": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "posture",
                                  "json": "posture,omitempty"
                                },
                                "x-order": 28,
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "visibility": {
                                "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                                "default": "public",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "visibility"
                                },
                                "x-order": 29,
                                "type": "string",
                                "enum": [
                                  "public",
                                  "org",
                                  "private"
                                ],
                                "x-enum-varnames": [
                                  "ScheduleVisibilityPublic",
                                  "ScheduleVisibilityOrg",
                                  "ScheduleVisibilityPrivate"
                                ]
                              },
                              "dryRun": {
                                "type": "boolean",
                                "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                                "default": false,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "dry_run"
                                },
                                "x-order": 30
                              },
                              "createdByClient": {
                                "type": "string",
                                "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_by_client",
                                  "json": "createdByClient,omitempty"
                                },
                                "x-order": 31
                              },
                              "lastOutcome": {
                                "type": "string",
                                "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                                "enum": [
                                  "completed",
                                  "failed",
                                  "cancelled"
                                ],
                                "x-enum-varnames": [
                                  "ScheduleLastOutcomeCompleted",
                                  "ScheduleLastOutcomeFailed",
                                  "ScheduleLastOutcomeCancelled"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "last_outcome",
                                  "json": "lastOutcome,omitempty"
                                },
                                "x-order": 32
                              },
                              "lastOutcomeEventId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "LastOutcomeEventID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "last_outcome_event_id",
                                  "json": "lastOutcomeEventId,omitempty"
                                },
                                "x-order": 33
                              },
                              "placement": {
                                "description": "Where the schedule runs first: `account` (the default) or `computer`. An explicit value is kept as set at creation. The account server resolves a defaulted one to `computer` when the Blowhorn routes registry does not allow the account for the action. A stored `account` is resolved again, on an update that changes `action` or `params.platform` and sends no `placement`, to `computer` when the registry does not allow the account for the new action; a stored `computer` is never resolved again. The claim enforces it: a hosted runner takes only `account` schedules, and a client computer takes `computer` schedules at their due time and `account` ones once they are `fallbackWaitMinutes` past due and unclaimed. A computer's claim on an `account` schedule before then answers `409`; with the organization's `hostedRuns` switch off, no live runner connection of the owner, a plan that does not grant the feature for the action, or a spent daily or at-once cap, no wait applies and a computer claims it at its due time. Schedules stored before the hosted runner shipped read `computer`.\n",
                                "default": "account",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "placement",
                                  "json": "placement,omitempty"
                                },
                                "x-order": 34,
                                "type": "string",
                                "enum": [
                                  "computer",
                                  "account"
                                ],
                                "x-enum-varnames": [
                                  "SchedulePlacementComputer",
                                  "SchedulePlacementAccount"
                                ]
                              },
                              "fallbackWaitMinutes": {
                                "description": "Minutes past due after which a client computer may claim an `account` schedule while it is unclaimed. No effect on a `computer` schedule. Default 5.\n",
                                "default": 5,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "fallback_wait_minutes",
                                  "json": "fallbackWaitMinutes,omitempty"
                                },
                                "x-order": 35,
                                "type": "integer",
                                "minimum": 0,
                                "maximum": 1440
                              }
                            }
                          },
                          "claimId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ClaimID"
                          },
                          "leaseExpiresAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "When the lease and the claim lapse unless the run ends first."
                          },
                          "token": {
                            "type": "string",
                            "minLength": 1,
                            "description": "The run token, an opaque bearer value, held in memory for this one run and never stored or logged."
                          },
                          "claims": {
                            "type": "object",
                            "additionalProperties": false,
                            "description": "What a run token asserts, and everything it asserts: one member, one organization, one schedule and one runner connection, for at most 30 minutes. The server checks them on every call the token makes, so a run can act only as that member, in that organization, on that schedule, and read only that schedule's credentials. `expiresAt` is never later than the claim's own `expiresAt`, and never more than `lifetimeSeconds` (at most 1800) after `issuedAt`. `expiresAt` is the one that decides: a checker reads `expiresAt`, and the server always sets `lifetimeSeconds` to `expiresAt` minus `issuedAt`, never a mismatched pair.",
                            "required": [
                              "memberId",
                              "organizationId",
                              "scheduleId",
                              "runnerConnectionId",
                              "issuedAt",
                              "expiresAt",
                              "lifetimeSeconds"
                            ],
                            "properties": {
                              "memberId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "MemberID"
                              },
                              "organizationId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "OrganizationID"
                              },
                              "scheduleId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ScheduleID"
                              },
                              "runnerConnectionId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "RunnerConnectionID"
                              },
                              "issuedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When the token was minted."
                              },
                              "expiresAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When the token stops working. At most 30 minutes after `issuedAt`."
                              },
                              "lifetimeSeconds": {
                                "type": "integer",
                                "minimum": 1,
                                "maximum": 1800,
                                "description": "Seconds from `issuedAt` to `expiresAt`, always equal to that difference. Never more than 1800, 30 minutes. `expiresAt` decides."
                              }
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
      },
      "runnerSecret": {
        "type": "http",
        "scheme": "bearer",
        "description": "The deployment secret shared by the account server and the hosted runner. It is never given to a member."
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
      "MeshkitError403": {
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
      "MeshkitError409": {
        "description": "Conflict",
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
      "connectionId": {
        "name": "connectionId",
        "in": "path",
        "required": true,
        "description": "ID of the runner connection.",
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
      }
    },
    "schemas": {
      "RunnerConnection": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Runner Connection Schema",
        "description": "A member's hosted runner connection: the one connection (kind `runner`) a\nhosted runner acts through for one member in one organization. It is the\nholder of the claims the hosted runner takes on the member's schedules and\nthe connection a run token names. A member has at most one per\norganization. A client creates it only with `createRunnerConnection` and\ndeletes it only with `deleteRunnerConnection`; the server also creates it\nwhen the member connects a credential for an API method, or when account\nruns start for the organization (hosted runs become available to it again) and\nthe credential is already connected, never for a member who deleted theirs.\nGeneric connection registration, update and delete refuse the kind `runner`\n(see docs/hosted-runner-contract.md). Having it lets the member's `account`\nschedules run in the account; deleting it withdraws that, and their\nschedules run on a client computer again. It carries no secret and no credential.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "ownerId",
          "kind",
          "name",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Server-generated ID of the runner connection (`connections.id`).",
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "organizationId": {
            "description": "Owning organization ID. Derived from the authenticated session, never client-settable.",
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
          "ownerId": {
            "description": "ID of the member the runner connection acts for. Server-set from the session.",
            "x-go-name": "OwnerID",
            "x-oapi-codegen-extra-tags": {
              "db": "owner"
            },
            "x-order": 3,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "kind": {
            "type": "string",
            "description": "Always `runner`, the kind reserved for hosted runner connections.",
            "enum": [
              "runner"
            ],
            "default": "runner",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 4
          },
          "name": {
            "type": "string",
            "description": "Server-assigned display name.",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "name"
            },
            "x-order": 5
          },
          "createdAt": {
            "description": "Time the member consented, which is when the connection was created.",
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 6,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Time the connection last changed.",
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 7,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was deleted. Null while live.",
            "nullable": true,
            "readOnly": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at"
            },
            "x-order": 8
          }
        }
      },
      "RunnerTakePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Body of takeRunnerRuns: who is taking and how much. `holder` names the runner process taking, and an unchanged `holder` is what makes a repeat return the same runs.",
        "required": [
          "holder"
        ],
        "properties": {
          "holder": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "Stable name of the taking runner process, such as its pod name. Not a secret."
          },
          "limit": {
            "type": "integer",
            "minimum": 1,
            "maximum": 50,
            "default": 1,
            "description": "The most runs to take in this call."
          },
          "leaseSeconds": {
            "type": "integer",
            "minimum": 60,
            "maximum": 1800,
            "default": 1800,
            "description": "How long the lease on each taken run lasts, and the longest its run token lives. Never more than 30 minutes."
          }
        }
      },
      "RunnerRunTokenClaims": {
        "type": "object",
        "additionalProperties": false,
        "description": "What a run token asserts, and everything it asserts: one member, one organization, one schedule and one runner connection, for at most 30 minutes. The server checks them on every call the token makes, so a run can act only as that member, in that organization, on that schedule, and read only that schedule's credentials. `expiresAt` is never later than the claim's own `expiresAt`, and never more than `lifetimeSeconds` (at most 1800) after `issuedAt`. `expiresAt` is the one that decides: a checker reads `expiresAt`, and the server always sets `lifetimeSeconds` to `expiresAt` minus `issuedAt`, never a mismatched pair.",
        "required": [
          "memberId",
          "organizationId",
          "scheduleId",
          "runnerConnectionId",
          "issuedAt",
          "expiresAt",
          "lifetimeSeconds"
        ],
        "properties": {
          "memberId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "MemberID"
          },
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID"
          },
          "scheduleId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ScheduleID"
          },
          "runnerConnectionId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "RunnerConnectionID"
          },
          "issuedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the token was minted."
          },
          "expiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the token stops working. At most 30 minutes after `issuedAt`."
          },
          "lifetimeSeconds": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1800,
            "description": "Seconds from `issuedAt` to `expiresAt`, always equal to that difference. Never more than 1800, 30 minutes. `expiresAt` decides."
          }
        }
      },
      "RunnerRun": {
        "type": "object",
        "additionalProperties": false,
        "description": "One schedule a hosted runner took, with the claim it holds and the run token to act with.",
        "required": [
          "schedule",
          "claimId",
          "leaseExpiresAt",
          "token",
          "claims"
        ],
        "properties": {
          "schedule": {
            "x-go-type": "schedulev1beta3.Schedule",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/schedule",
              "name": "schedulev1beta3"
            },
            "description": "The schedule taken, as the schedule construct reads it.",
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Schedule Schema",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "organizationId",
              "name",
              "action",
              "enabled",
              "timezone",
              "status",
              "retryCount",
              "maxRetries",
              "visibility",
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
                "readOnly": true,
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
                "readOnly": true,
                "x-go-name": "OrganizationID",
                "x-oapi-codegen-extra-tags": {
                  "db": "organization_id"
                },
                "x-order": 2
              },
              "workspaceId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "workspace_id",
                  "json": "workspaceId,omitempty"
                },
                "x-order": 3
              },
              "createdBy": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "readOnly": true,
                "x-go-name": "CreatedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "owner"
                },
                "x-order": 4
              },
              "name": {
                "type": "string",
                "description": "Human-readable name for the schedule.",
                "minLength": 1,
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "name"
                },
                "x-order": 5
              },
              "action": {
                "type": "string",
                "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                "minLength": 1,
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "action"
                },
                "x-order": 6
              },
              "targetType": {
                "x-oapi-codegen-extra-tags": {
                  "db": "target_type",
                  "json": "targetType,omitempty"
                },
                "x-order": 7,
                "type": "string",
                "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                "pattern": "^[a-z][a-z0-9_]*$",
                "minLength": 1,
                "maxLength": 64
              },
              "targetId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "TargetID",
                "x-oapi-codegen-extra-tags": {
                  "db": "target_id",
                  "json": "targetId,omitempty"
                },
                "x-order": 8
              },
              "params": {
                "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                "x-go-type": "core.Map",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "params"
                },
                "x-order": 9,
                "type": "object",
                "required": [
                  "rowNumber"
                ],
                "properties": {
                  "rowNumber": {
                    "type": "integer",
                    "format": "int64",
                    "minimum": 1,
                    "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                    "x-order": 1
                  },
                  "profile": {
                    "type": "string",
                    "description": "Name of the publishing profile the action runs as.",
                    "minLength": 1,
                    "maxLength": 255,
                    "x-order": 2
                  },
                  "platform": {
                    "x-order": 3,
                    "type": "string",
                    "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                    "enum": [
                      "all",
                      "bluesky",
                      "github",
                      "hn",
                      "layer5",
                      "linkedin",
                      "meshery",
                      "reddit",
                      "slack",
                      "x",
                      "youtube",
                      "tiktok"
                    ],
                    "x-enum-varnames": [
                      "SchedulePlatformAll",
                      "SchedulePlatformBluesky",
                      "SchedulePlatformGithub",
                      "SchedulePlatformHn",
                      "SchedulePlatformLayer5",
                      "SchedulePlatformLinkedin",
                      "SchedulePlatformMeshery",
                      "SchedulePlatformReddit",
                      "SchedulePlatformSlack",
                      "SchedulePlatformX",
                      "SchedulePlatformYoutube",
                      "SchedulePlatformTiktok"
                    ]
                  },
                  "driverMode": {
                    "x-order": 4,
                    "type": "string",
                    "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                    "enum": [
                      "default",
                      "extension",
                      "extension-classic",
                      "extension-background",
                      "cdp",
                      "persistent"
                    ],
                    "x-enum-varnames": [
                      "ScheduleDriverModeDefault",
                      "ScheduleDriverModeExtension",
                      "ScheduleDriverModeExtensionClassic",
                      "ScheduleDriverModeExtensionBackground",
                      "ScheduleDriverModeCdp",
                      "ScheduleDriverModePersistent"
                    ]
                  },
                  "args": {
                    "x-order": 5,
                    "type": "object",
                    "additionalProperties": false,
                    "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                    "properties": {
                      "target": {
                        "type": "string",
                        "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`, the YouTube channels for `subscribe`.",
                        "minLength": 1,
                        "maxLength": 2048
                      },
                      "amplify": {
                        "type": "string",
                        "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                        "minLength": 1,
                        "maxLength": 2048
                      },
                      "message": {
                        "type": "string",
                        "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                        "minLength": 1,
                        "maxLength": 10000
                      },
                      "page": {
                        "type": "string",
                        "description": "The page `invite` invites connections to follow.",
                        "minLength": 1,
                        "maxLength": 2048
                      },
                      "source": {
                        "type": "string",
                        "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                        "minLength": 1,
                        "maxLength": 255
                      },
                      "limit": {
                        "type": "integer",
                        "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                        "minimum": 0
                      },
                      "olderThan": {
                        "type": "integer",
                        "description": "For `withdraw`, the age in days an invitation must exceed.",
                        "minimum": 0
                      },
                      "lookback": {
                        "type": "integer",
                        "description": "For `analytics`, how many days back to collect.",
                        "minimum": 0
                      },
                      "sample": {
                        "type": "integer",
                        "description": "How many roster entries `connect` or `reconcile` samples.",
                        "minimum": 0
                      },
                      "apply": {
                        "type": "boolean",
                        "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                      },
                      "reconcile": {
                        "type": "boolean",
                        "description": "For `connect`, reconcile the roster first."
                      },
                      "connections": {
                        "type": "string",
                        "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                        "minLength": 1,
                        "maxLength": 255,
                        "pattern": "^[^/\\\\.][^/\\\\]*$"
                      },
                      "exclude": {
                        "type": "string",
                        "description": "Comma-separated accounts or items the run leaves alone.",
                        "minLength": 1,
                        "maxLength": 2048
                      },
                      "headless": {
                        "type": "boolean",
                        "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                      },
                      "verbose": {
                        "type": "boolean",
                        "description": "Write a detailed run log."
                      },
                      "recordProof": {
                        "type": "string",
                        "description": "Whether a run of a browser action keeps proof: a video of the tab\nthe posting client drives, from the run's first action to its end.\nLeft out, the client uses the profile's own default; a value here\nwins over that default for this schedule's runs. Accepted by the\nactions that drive a browser to act on a platform (`post`, `invite`,\n`connect`, `accept`, `withdraw`, `follow` and `comment`); any other\naction refuses it with 400. The video stays on the computer that ran\nthe schedule.\n",
                        "enum": [
                          "never",
                          "on_failure",
                          "always"
                        ],
                        "x-enum-varnames": [
                          "ScheduleRecordProofNever",
                          "ScheduleRecordProofOnFailure",
                          "ScheduleRecordProofAlways"
                        ],
                        "x-enumDescriptions": {
                          "never": "Keep no video.",
                          "on_failure": "Keep the video only when the run fails.",
                          "always": "Keep the video of every run."
                        }
                      },
                      "query": {
                        "type": "string",
                        "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                        "minLength": 1,
                        "maxLength": 2048
                      },
                      "subreddit": {
                        "type": "string",
                        "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                        "minLength": 1,
                        "maxLength": 255
                      },
                      "sort": {
                        "type": "string",
                        "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                        "enum": [
                          "top",
                          "latest"
                        ],
                        "x-enum-varnames": [
                          "ScheduleWatchSortTop",
                          "ScheduleWatchSortLatest"
                        ]
                      },
                      "window": {
                        "type": "string",
                        "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                        "enum": [
                          "hour",
                          "day",
                          "week",
                          "month",
                          "year",
                          "all"
                        ],
                        "x-enum-varnames": [
                          "ScheduleWatchWindowHour",
                          "ScheduleWatchWindowDay",
                          "ScheduleWatchWindowWeek",
                          "ScheduleWatchWindowMonth",
                          "ScheduleWatchWindowYear",
                          "ScheduleWatchWindowAll"
                        ]
                      },
                      "redditConsent": {
                        "type": "boolean",
                        "deprecated": true,
                        "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                      }
                    }
                  },
                  "heldMaxRetries": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                    "x-order": 6
                  }
                }
              },
              "enabled": {
                "type": "boolean",
                "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                "default": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "enabled"
                },
                "x-order": 10
              },
              "runAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the schedule first becomes due.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "run_at"
                },
                "x-order": 11
              },
              "nextRunAt": {
                "type": "string",
                "format": "date-time",
                "description": "Next time the schedule becomes due. Null when it is never due again.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "next_run"
                },
                "x-order": 12
              },
              "recurrence": {
                "x-oapi-codegen-extra-tags": {
                  "db": "recurrence"
                },
                "x-order": 13,
                "type": "string",
                "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                "maxLength": 255,
                "default": ""
              },
              "timezone": {
                "x-oapi-codegen-extra-tags": {
                  "db": "timezone"
                },
                "x-order": 14,
                "type": "string",
                "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                "minLength": 1,
                "maxLength": 64,
                "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                "default": "UTC"
              },
              "status": {
                "x-oapi-codegen-extra-tags": {
                  "db": "status"
                },
                "x-order": 15,
                "type": "string",
                "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                "enum": [
                  "pending",
                  "scheduled",
                  "assigned",
                  "claimed",
                  "running",
                  "retrying",
                  "completed",
                  "failed",
                  "cancelled"
                ],
                "x-enum-varnames": [
                  "Pending",
                  "Scheduled",
                  "Assigned",
                  "Claimed",
                  "Running",
                  "Retrying",
                  "Completed",
                  "Failed",
                  "Cancelled"
                ]
              },
              "retryCount": {
                "type": "integer",
                "description": "Attempts already retried for the current run.",
                "minimum": 0,
                "default": 0,
                "x-oapi-codegen-extra-tags": {
                  "db": "retry_count"
                },
                "x-order": 16
              },
              "maxRetries": {
                "type": "integer",
                "description": "Maximum retries before the run is marked failed.",
                "minimum": 0,
                "default": 0,
                "x-oapi-codegen-extra-tags": {
                  "db": "max_retries"
                },
                "x-order": 17
              },
              "retryDelayMinutes": {
                "type": "integer",
                "description": "Minutes to wait before a retry becomes due.",
                "minimum": 0,
                "default": 0,
                "x-oapi-codegen-extra-tags": {
                  "db": "retry_delay_minutes"
                },
                "x-order": 18
              },
              "lastRunAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                "nullable": true,
                "readOnly": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "last_run"
                },
                "x-order": 19
              },
              "lastError": {
                "type": "string",
                "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                "maxLength": 5000,
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "last_error"
                },
                "x-order": 20
              },
              "claim": {
                "x-go-type": "*claimv1beta3.Claim",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/claim",
                  "name": "claimv1beta3"
                },
                "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "-",
                  "json": "claim,omitempty"
                },
                "x-order": 21,
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Claim Schema",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "id",
                  "organizationId",
                  "resourceType",
                  "resourceId",
                  "status",
                  "claimedAt",
                  "expiresAt",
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
                  "resourceType": {
                    "type": "string",
                    "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                    "minLength": 1,
                    "maxLength": 64,
                    "x-oapi-codegen-extra-tags": {
                      "db": "resource_type"
                    },
                    "x-order": 3
                  },
                  "resourceId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "resource_id"
                    },
                    "x-order": 4
                  },
                  "claimantConnectionId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "ClaimantConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "claimant_connection_id",
                      "json": "claimantConnectionId,omitempty"
                    },
                    "x-order": 5
                  },
                  "claimantUserId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "ClaimantUserID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "claimant_user_id",
                      "json": "claimantUserId,omitempty"
                    },
                    "x-order": 6
                  },
                  "status": {
                    "type": "string",
                    "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                    "enum": [
                      "active",
                      "released",
                      "expired"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "db": "status"
                    },
                    "x-order": 7
                  },
                  "claimedAt": {
                    "description": "Time the claim was taken.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "claimed_at"
                    },
                    "x-order": 8,
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "expiresAt": {
                    "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "expires_at"
                    },
                    "x-order": 9,
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "renewedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time of the last renewal. Null until the claim is first renewed.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "renewed_at"
                    },
                    "x-order": 10
                  },
                  "releasedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the claim was released. Null while the claim is active or after it expired.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "released_at"
                    },
                    "x-order": 11
                  },
                  "outcome": {
                    "type": "string",
                    "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                    "enum": [
                      "completed",
                      "failed",
                      "cancelled"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "db": "outcome",
                      "json": "outcome,omitempty"
                    },
                    "x-order": 12
                  },
                  "outcomeError": {
                    "type": "string",
                    "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                    "maxLength": 5000,
                    "x-oapi-codegen-extra-tags": {
                      "db": "outcome_error",
                      "json": "outcomeError,omitempty"
                    },
                    "x-order": 13
                  },
                  "outcomeEventId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "OutcomeEventID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "outcome_event_id",
                      "json": "outcomeEventId,omitempty"
                    },
                    "x-order": 14
                  },
                  "releasedBy": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "ReleasedBy",
                    "x-oapi-codegen-extra-tags": {
                      "db": "released_by",
                      "json": "releasedBy,omitempty"
                    },
                    "x-order": 15
                  },
                  "createdAt": {
                    "description": "Timestamp of claim creation.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "created_at"
                    },
                    "x-order": 16,
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "updatedAt": {
                    "description": "Timestamp of last claim modification.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "updated_at"
                    },
                    "x-order": 17,
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  }
                }
              },
              "pausedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                "nullable": true,
                "readOnly": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "paused_at"
                },
                "x-order": 22
              },
              "pausedBy": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "paused_by",
                  "json": "pausedBy,omitempty"
                },
                "x-order": 23
              },
              "pauseReason": {
                "type": "string",
                "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                "maxLength": 1000,
                "x-oapi-codegen-extra-tags": {
                  "db": "pause_reason"
                },
                "x-order": 24
              },
              "createdAt": {
                "description": "Timestamp of schedule creation.",
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at"
                },
                "x-order": 25,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updatedAt": {
                "description": "Timestamp of last schedule modification.",
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at"
                },
                "x-order": 26,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "deletedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                "nullable": true,
                "readOnly": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at"
                },
                "x-order": 27
              },
              "posture": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "posture",
                  "json": "posture,omitempty"
                },
                "x-order": 28,
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "visibility": {
                "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                "default": "public",
                "x-oapi-codegen-extra-tags": {
                  "db": "visibility"
                },
                "x-order": 29,
                "type": "string",
                "enum": [
                  "public",
                  "org",
                  "private"
                ],
                "x-enum-varnames": [
                  "ScheduleVisibilityPublic",
                  "ScheduleVisibilityOrg",
                  "ScheduleVisibilityPrivate"
                ]
              },
              "dryRun": {
                "type": "boolean",
                "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                "default": false,
                "x-oapi-codegen-extra-tags": {
                  "db": "dry_run"
                },
                "x-order": 30
              },
              "createdByClient": {
                "type": "string",
                "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_by_client",
                  "json": "createdByClient,omitempty"
                },
                "x-order": 31
              },
              "lastOutcome": {
                "type": "string",
                "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                "enum": [
                  "completed",
                  "failed",
                  "cancelled"
                ],
                "x-enum-varnames": [
                  "ScheduleLastOutcomeCompleted",
                  "ScheduleLastOutcomeFailed",
                  "ScheduleLastOutcomeCancelled"
                ],
                "x-oapi-codegen-extra-tags": {
                  "db": "last_outcome",
                  "json": "lastOutcome,omitempty"
                },
                "x-order": 32
              },
              "lastOutcomeEventId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "LastOutcomeEventID",
                "x-oapi-codegen-extra-tags": {
                  "db": "last_outcome_event_id",
                  "json": "lastOutcomeEventId,omitempty"
                },
                "x-order": 33
              },
              "placement": {
                "description": "Where the schedule runs first: `account` (the default) or `computer`. An explicit value is kept as set at creation. The account server resolves a defaulted one to `computer` when the Blowhorn routes registry does not allow the account for the action. A stored `account` is resolved again, on an update that changes `action` or `params.platform` and sends no `placement`, to `computer` when the registry does not allow the account for the new action; a stored `computer` is never resolved again. The claim enforces it: a hosted runner takes only `account` schedules, and a client computer takes `computer` schedules at their due time and `account` ones once they are `fallbackWaitMinutes` past due and unclaimed. A computer's claim on an `account` schedule before then answers `409`; with the organization's `hostedRuns` switch off, no live runner connection of the owner, a plan that does not grant the feature for the action, or a spent daily or at-once cap, no wait applies and a computer claims it at its due time. Schedules stored before the hosted runner shipped read `computer`.\n",
                "default": "account",
                "x-oapi-codegen-extra-tags": {
                  "db": "placement",
                  "json": "placement,omitempty"
                },
                "x-order": 34,
                "type": "string",
                "enum": [
                  "computer",
                  "account"
                ],
                "x-enum-varnames": [
                  "SchedulePlacementComputer",
                  "SchedulePlacementAccount"
                ]
              },
              "fallbackWaitMinutes": {
                "description": "Minutes past due after which a client computer may claim an `account` schedule while it is unclaimed. No effect on a `computer` schedule. Default 5.\n",
                "default": 5,
                "x-oapi-codegen-extra-tags": {
                  "db": "fallback_wait_minutes",
                  "json": "fallbackWaitMinutes,omitempty"
                },
                "x-order": 35,
                "type": "integer",
                "minimum": 0,
                "maximum": 1440
              }
            }
          },
          "claimId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ClaimID"
          },
          "leaseExpiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the lease and the claim lapse unless the run ends first."
          },
          "token": {
            "type": "string",
            "minLength": 1,
            "description": "The run token, an opaque bearer value, held in memory for this one run and never stored or logged."
          },
          "claims": {
            "type": "object",
            "additionalProperties": false,
            "description": "What a run token asserts, and everything it asserts: one member, one organization, one schedule and one runner connection, for at most 30 minutes. The server checks them on every call the token makes, so a run can act only as that member, in that organization, on that schedule, and read only that schedule's credentials. `expiresAt` is never later than the claim's own `expiresAt`, and never more than `lifetimeSeconds` (at most 1800) after `issuedAt`. `expiresAt` is the one that decides: a checker reads `expiresAt`, and the server always sets `lifetimeSeconds` to `expiresAt` minus `issuedAt`, never a mismatched pair.",
            "required": [
              "memberId",
              "organizationId",
              "scheduleId",
              "runnerConnectionId",
              "issuedAt",
              "expiresAt",
              "lifetimeSeconds"
            ],
            "properties": {
              "memberId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "MemberID"
              },
              "organizationId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "OrganizationID"
              },
              "scheduleId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ScheduleID"
              },
              "runnerConnectionId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "RunnerConnectionID"
              },
              "issuedAt": {
                "type": "string",
                "format": "date-time",
                "description": "When the token was minted."
              },
              "expiresAt": {
                "type": "string",
                "format": "date-time",
                "description": "When the token stops working. At most 30 minutes after `issuedAt`."
              },
              "lifetimeSeconds": {
                "type": "integer",
                "minimum": 1,
                "maximum": 1800,
                "description": "Seconds from `issuedAt` to `expiresAt`, always equal to that difference. Never more than 1800, 30 minutes. `expiresAt` decides."
              }
            }
          }
        }
      },
      "RunnerRunsPage": {
        "type": "object",
        "additionalProperties": false,
        "description": "The answer of takeRunnerRuns.",
        "required": [
          "runs"
        ],
        "properties": {
          "runs": {
            "type": "array",
            "description": "The runs taken; empty when nothing is due.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One schedule a hosted runner took, with the claim it holds and the run token to act with.",
              "required": [
                "schedule",
                "claimId",
                "leaseExpiresAt",
                "token",
                "claims"
              ],
              "properties": {
                "schedule": {
                  "x-go-type": "schedulev1beta3.Schedule",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/schedule",
                    "name": "schedulev1beta3"
                  },
                  "description": "The schedule taken, as the schedule construct reads it.",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Schema",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "name",
                    "action",
                    "enabled",
                    "timezone",
                    "status",
                    "retryCount",
                    "maxRetries",
                    "visibility",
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
                      "readOnly": true,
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
                      "readOnly": true,
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2
                    },
                    "workspaceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3
                    },
                    "createdBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Human-readable name for the schedule.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "action": {
                      "type": "string",
                      "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "action"
                      },
                      "x-order": 6
                    },
                    "targetType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_type",
                        "json": "targetType,omitempty"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                      "pattern": "^[a-z][a-z0-9_]*$",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "targetId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8
                    },
                    "params": {
                      "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "params"
                      },
                      "x-order": 9,
                      "type": "object",
                      "required": [
                        "rowNumber"
                      ],
                      "properties": {
                        "rowNumber": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 1,
                          "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                          "x-order": 1
                        },
                        "profile": {
                          "type": "string",
                          "description": "Name of the publishing profile the action runs as.",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 2
                        },
                        "platform": {
                          "x-order": 3,
                          "type": "string",
                          "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                          "enum": [
                            "all",
                            "bluesky",
                            "github",
                            "hn",
                            "layer5",
                            "linkedin",
                            "meshery",
                            "reddit",
                            "slack",
                            "x",
                            "youtube",
                            "tiktok"
                          ],
                          "x-enum-varnames": [
                            "SchedulePlatformAll",
                            "SchedulePlatformBluesky",
                            "SchedulePlatformGithub",
                            "SchedulePlatformHn",
                            "SchedulePlatformLayer5",
                            "SchedulePlatformLinkedin",
                            "SchedulePlatformMeshery",
                            "SchedulePlatformReddit",
                            "SchedulePlatformSlack",
                            "SchedulePlatformX",
                            "SchedulePlatformYoutube",
                            "SchedulePlatformTiktok"
                          ]
                        },
                        "driverMode": {
                          "x-order": 4,
                          "type": "string",
                          "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                          "enum": [
                            "default",
                            "extension",
                            "extension-classic",
                            "extension-background",
                            "cdp",
                            "persistent"
                          ],
                          "x-enum-varnames": [
                            "ScheduleDriverModeDefault",
                            "ScheduleDriverModeExtension",
                            "ScheduleDriverModeExtensionClassic",
                            "ScheduleDriverModeExtensionBackground",
                            "ScheduleDriverModeCdp",
                            "ScheduleDriverModePersistent"
                          ]
                        },
                        "args": {
                          "x-order": 5,
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                          "properties": {
                            "target": {
                              "type": "string",
                              "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`, the YouTube channels for `subscribe`.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "amplify": {
                              "type": "string",
                              "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "message": {
                              "type": "string",
                              "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 10000
                            },
                            "page": {
                              "type": "string",
                              "description": "The page `invite` invites connections to follow.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "source": {
                              "type": "string",
                              "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "limit": {
                              "type": "integer",
                              "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                              "minimum": 0
                            },
                            "olderThan": {
                              "type": "integer",
                              "description": "For `withdraw`, the age in days an invitation must exceed.",
                              "minimum": 0
                            },
                            "lookback": {
                              "type": "integer",
                              "description": "For `analytics`, how many days back to collect.",
                              "minimum": 0
                            },
                            "sample": {
                              "type": "integer",
                              "description": "How many roster entries `connect` or `reconcile` samples.",
                              "minimum": 0
                            },
                            "apply": {
                              "type": "boolean",
                              "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                            },
                            "reconcile": {
                              "type": "boolean",
                              "description": "For `connect`, reconcile the roster first."
                            },
                            "connections": {
                              "type": "string",
                              "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                              "minLength": 1,
                              "maxLength": 255,
                              "pattern": "^[^/\\\\.][^/\\\\]*$"
                            },
                            "exclude": {
                              "type": "string",
                              "description": "Comma-separated accounts or items the run leaves alone.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "headless": {
                              "type": "boolean",
                              "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                            },
                            "verbose": {
                              "type": "boolean",
                              "description": "Write a detailed run log."
                            },
                            "recordProof": {
                              "type": "string",
                              "description": "Whether a run of a browser action keeps proof: a video of the tab\nthe posting client drives, from the run's first action to its end.\nLeft out, the client uses the profile's own default; a value here\nwins over that default for this schedule's runs. Accepted by the\nactions that drive a browser to act on a platform (`post`, `invite`,\n`connect`, `accept`, `withdraw`, `follow` and `comment`); any other\naction refuses it with 400. The video stays on the computer that ran\nthe schedule.\n",
                              "enum": [
                                "never",
                                "on_failure",
                                "always"
                              ],
                              "x-enum-varnames": [
                                "ScheduleRecordProofNever",
                                "ScheduleRecordProofOnFailure",
                                "ScheduleRecordProofAlways"
                              ],
                              "x-enumDescriptions": {
                                "never": "Keep no video.",
                                "on_failure": "Keep the video only when the run fails.",
                                "always": "Keep the video of every run."
                              }
                            },
                            "query": {
                              "type": "string",
                              "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "subreddit": {
                              "type": "string",
                              "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "sort": {
                              "type": "string",
                              "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                              "enum": [
                                "top",
                                "latest"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchSortTop",
                                "ScheduleWatchSortLatest"
                              ]
                            },
                            "window": {
                              "type": "string",
                              "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                              "enum": [
                                "hour",
                                "day",
                                "week",
                                "month",
                                "year",
                                "all"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchWindowHour",
                                "ScheduleWatchWindowDay",
                                "ScheduleWatchWindowWeek",
                                "ScheduleWatchWindowMonth",
                                "ScheduleWatchWindowYear",
                                "ScheduleWatchWindowAll"
                              ]
                            },
                            "redditConsent": {
                              "type": "boolean",
                              "deprecated": true,
                              "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                            }
                          }
                        },
                        "heldMaxRetries": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                          "x-order": 6
                        }
                      }
                    },
                    "enabled": {
                      "type": "boolean",
                      "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                      "default": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "enabled"
                      },
                      "x-order": 10
                    },
                    "runAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule first becomes due.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "run_at"
                      },
                      "x-order": 11
                    },
                    "nextRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Next time the schedule becomes due. Null when it is never due again.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "next_run"
                      },
                      "x-order": 12
                    },
                    "recurrence": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "recurrence"
                      },
                      "x-order": 13,
                      "type": "string",
                      "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                      "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                      "maxLength": 255,
                      "default": ""
                    },
                    "timezone": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "timezone"
                      },
                      "x-order": 14,
                      "type": "string",
                      "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                      "default": "UTC"
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 15,
                      "type": "string",
                      "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                      "enum": [
                        "pending",
                        "scheduled",
                        "assigned",
                        "claimed",
                        "running",
                        "retrying",
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "Pending",
                        "Scheduled",
                        "Assigned",
                        "Claimed",
                        "Running",
                        "Retrying",
                        "Completed",
                        "Failed",
                        "Cancelled"
                      ]
                    },
                    "retryCount": {
                      "type": "integer",
                      "description": "Attempts already retried for the current run.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_count"
                      },
                      "x-order": 16
                    },
                    "maxRetries": {
                      "type": "integer",
                      "description": "Maximum retries before the run is marked failed.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "max_retries"
                      },
                      "x-order": 17
                    },
                    "retryDelayMinutes": {
                      "type": "integer",
                      "description": "Minutes to wait before a retry becomes due.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_delay_minutes"
                      },
                      "x-order": 18
                    },
                    "lastRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_run"
                      },
                      "x-order": 19
                    },
                    "lastError": {
                      "type": "string",
                      "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                      "maxLength": 5000,
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_error"
                      },
                      "x-order": 20
                    },
                    "claim": {
                      "x-go-type": "*claimv1beta3.Claim",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/claim",
                        "name": "claimv1beta3"
                      },
                      "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "claim,omitempty"
                      },
                      "x-order": 21,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Claim Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "resourceType",
                        "resourceId",
                        "status",
                        "claimedAt",
                        "expiresAt",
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
                        "resourceType": {
                          "type": "string",
                          "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                          "minLength": 1,
                          "maxLength": 64,
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_type"
                          },
                          "x-order": 3
                        },
                        "resourceId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4
                        },
                        "claimantConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5
                        },
                        "claimantUserId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                          "enum": [
                            "active",
                            "released",
                            "expired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 7
                        },
                        "claimedAt": {
                          "description": "Time the claim was taken.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimed_at"
                          },
                          "x-order": 8,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "expiresAt": {
                          "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 9,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "renewedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time of the last renewal. Null until the claim is first renewed.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "renewed_at"
                          },
                          "x-order": 10
                        },
                        "releasedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the claim was released. Null while the claim is active or after it expired.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_at"
                          },
                          "x-order": 11
                        },
                        "outcome": {
                          "type": "string",
                          "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                          "enum": [
                            "completed",
                            "failed",
                            "cancelled"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome",
                            "json": "outcome,omitempty"
                          },
                          "x-order": 12
                        },
                        "outcomeError": {
                          "type": "string",
                          "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                          "maxLength": 5000,
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_error",
                            "json": "outcomeError,omitempty"
                          },
                          "x-order": 13
                        },
                        "outcomeEventId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14
                        },
                        "releasedBy": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15
                        },
                        "createdAt": {
                          "description": "Timestamp of claim creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 16,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last claim modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 17,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_at"
                      },
                      "x-order": 22
                    },
                    "pausedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23
                    },
                    "pauseReason": {
                      "type": "string",
                      "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                      "maxLength": 1000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "pause_reason"
                      },
                      "x-order": 24
                    },
                    "createdAt": {
                      "description": "Timestamp of schedule creation.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 25,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last schedule modification.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 26,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 27
                    },
                    "posture": {
                      "x-go-type": "*posturev1beta3.Posture",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/posture",
                        "name": "posturev1beta3"
                      },
                      "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "posture",
                        "json": "posture,omitempty"
                      },
                      "x-order": 28,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Posture Schema",
                      "type": "string",
                      "enum": [
                        "cautious",
                        "standard",
                        "brisk"
                      ]
                    },
                    "visibility": {
                      "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                      "default": "public",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility"
                      },
                      "x-order": 29,
                      "type": "string",
                      "enum": [
                        "public",
                        "org",
                        "private"
                      ],
                      "x-enum-varnames": [
                        "ScheduleVisibilityPublic",
                        "ScheduleVisibilityOrg",
                        "ScheduleVisibilityPrivate"
                      ]
                    },
                    "dryRun": {
                      "type": "boolean",
                      "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                      "default": false,
                      "x-oapi-codegen-extra-tags": {
                        "db": "dry_run"
                      },
                      "x-order": 30
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 31
                    },
                    "lastOutcome": {
                      "type": "string",
                      "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "ScheduleLastOutcomeCompleted",
                        "ScheduleLastOutcomeFailed",
                        "ScheduleLastOutcomeCancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome",
                        "json": "lastOutcome,omitempty"
                      },
                      "x-order": 32
                    },
                    "lastOutcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33
                    },
                    "placement": {
                      "description": "Where the schedule runs first: `account` (the default) or `computer`. An explicit value is kept as set at creation. The account server resolves a defaulted one to `computer` when the Blowhorn routes registry does not allow the account for the action. A stored `account` is resolved again, on an update that changes `action` or `params.platform` and sends no `placement`, to `computer` when the registry does not allow the account for the new action; a stored `computer` is never resolved again. The claim enforces it: a hosted runner takes only `account` schedules, and a client computer takes `computer` schedules at their due time and `account` ones once they are `fallbackWaitMinutes` past due and unclaimed. A computer's claim on an `account` schedule before then answers `409`; with the organization's `hostedRuns` switch off, no live runner connection of the owner, a plan that does not grant the feature for the action, or a spent daily or at-once cap, no wait applies and a computer claims it at its due time. Schedules stored before the hosted runner shipped read `computer`.\n",
                      "default": "account",
                      "x-oapi-codegen-extra-tags": {
                        "db": "placement",
                        "json": "placement,omitempty"
                      },
                      "x-order": 34,
                      "type": "string",
                      "enum": [
                        "computer",
                        "account"
                      ],
                      "x-enum-varnames": [
                        "SchedulePlacementComputer",
                        "SchedulePlacementAccount"
                      ]
                    },
                    "fallbackWaitMinutes": {
                      "description": "Minutes past due after which a client computer may claim an `account` schedule while it is unclaimed. No effect on a `computer` schedule. Default 5.\n",
                      "default": 5,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fallback_wait_minutes",
                        "json": "fallbackWaitMinutes,omitempty"
                      },
                      "x-order": 35,
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 1440
                    }
                  }
                },
                "claimId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ClaimID"
                },
                "leaseExpiresAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the lease and the claim lapse unless the run ends first."
                },
                "token": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The run token, an opaque bearer value, held in memory for this one run and never stored or logged."
                },
                "claims": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "What a run token asserts, and everything it asserts: one member, one organization, one schedule and one runner connection, for at most 30 minutes. The server checks them on every call the token makes, so a run can act only as that member, in that organization, on that schedule, and read only that schedule's credentials. `expiresAt` is never later than the claim's own `expiresAt`, and never more than `lifetimeSeconds` (at most 1800) after `issuedAt`. `expiresAt` is the one that decides: a checker reads `expiresAt`, and the server always sets `lifetimeSeconds` to `expiresAt` minus `issuedAt`, never a mismatched pair.",
                  "required": [
                    "memberId",
                    "organizationId",
                    "scheduleId",
                    "runnerConnectionId",
                    "issuedAt",
                    "expiresAt",
                    "lifetimeSeconds"
                  ],
                  "properties": {
                    "memberId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "MemberID"
                    },
                    "organizationId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrganizationID"
                    },
                    "scheduleId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ScheduleID"
                    },
                    "runnerConnectionId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "RunnerConnectionID"
                    },
                    "issuedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the token was minted."
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the token stops working. At most 30 minutes after `issuedAt`."
                    },
                    "lifetimeSeconds": {
                      "type": "integer",
                      "minimum": 1,
                      "maximum": 1800,
                      "description": "Seconds from `issuedAt` to `expiresAt`, always equal to that difference. Never more than 1800, 30 minutes. `expiresAt` decides."
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

export default RunnerSchema;
