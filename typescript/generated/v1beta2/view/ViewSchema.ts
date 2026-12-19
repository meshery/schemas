/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ViewSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "View",
    "description": "OpenAPI schema for managing Meshery views — saved perspectives with filters and metadata.",
    "version": "v1beta2",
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
  "servers": [
    {
      "url": "https://cloud.meshery.io",
      "description": "Meshery Cloud production server URL"
    },
    {
      "url": "https://staging-cloud.meshery.io",
      "description": "Meshery Cloud staging server URL"
    },
    {
      "url": "http://localhost:9876",
      "description": "Meshery Cloud development server URL (controlled via PORT environment variable)"
    }
  ],
  "security": [
    {
      "jwt": []
    }
  ],
  "tags": [
    {
      "name": "views",
      "description": "APIs for managing Meshery views."
    }
  ],
  "components": {
    "responses": {
      "200": {
        "description": "ok",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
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
      }
    },
    "parameters": {
      "viewId": {
        "name": "viewId",
        "in": "path",
        "description": "View ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "view_id",
            "json": "view_id"
          },
          "x-go-type-name": "ViewId",
          "x-go-type-skip-optional-pointer": true
        },
        "required": true
      },
      "search": {
        "name": "search",
        "in": "query",
        "description": "Get responses that match search param value",
        "schema": {
          "type": "string"
        }
      },
      "order": {
        "name": "order",
        "in": "query",
        "description": "Get ordered responses",
        "schema": {
          "type": "string"
        }
      },
      "page": {
        "name": "page",
        "in": "query",
        "description": "Get responses by page",
        "schema": {
          "type": "integer",
          "minimum": 0
        }
      },
      "pageSize": {
        "name": "pageSize",
        "in": "query",
        "description": "Number of responses to return per page. Canonical camelCase pagination parameter; prefer this over the deprecated all-lowercase `pagesize`.",
        "schema": {
          "type": "integer",
          "minimum": 1
        }
      },
      "pagesize": {
        "name": "pagesize",
        "in": "query",
        "description": "Get responses by pagesize. Deprecated alias of pageSize.",
        "deprecated": true,
        "schema": {
          "type": "integer"
        }
      },
      "orgIdQuery": {
        "name": "orgId",
        "in": "query",
        "description": "Organization ID to scope the request.",
        "schema": {
          "type": "string"
        },
        "required": false
      },
      "userIdQuery": {
        "name": "userId",
        "in": "query",
        "description": "UUID of the user whose views to retrieve.",
        "schema": {
          "type": "string"
        },
        "required": false
      }
    },
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "ViewFilters": {
        "type": "object",
        "additionalProperties": true,
        "description": "Resource filters that define which Meshery resources this view displays.",
        "properties": {
          "k8sclusterIds": {
            "type": "array",
            "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
            "items": {
              "type": "string",
              "format": "uuid"
            }
          },
          "kinds": {
            "type": "array",
            "description": "Resource kinds included in the view.",
            "items": {
              "type": "string"
            }
          },
          "models": {
            "type": "array",
            "description": "Meshery models included in the view.",
            "items": {
              "type": "string"
            }
          },
          "namespaces": {
            "type": "array",
            "description": "Kubernetes namespaces included in the view.",
            "items": {
              "type": "string"
            }
          },
          "labels": {
            "type": "array",
            "description": "Label selectors in key=value form.",
            "items": {
              "type": "string"
            }
          },
          "search": {
            "type": "string",
            "description": "Optional text used to filter resources in the view.",
            "maxLength": 255
          }
        },
        "x-go-type": "core.Map",
        "x-go-type-import": {
          "path": "github.com/meshery/schemas/models/core",
          "name": "core"
        },
        "x-go-type-skip-optional-pointer": true
      },
      "MesheryView": {
        "$id": "https://schemas.meshery.io/view.yaml",
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "MesheryView",
        "description": "A saved view with filters and metadata that defines a customized perspective of Meshery resources. Learn more at https://docs.meshery.io/concepts/logical/views",
        "additionalProperties": false,
        "type": "object",
        "example": {
          "id": "00000000-0000-0000-0000-000000000000",
          "name": "My Kubernetes View",
          "visibility": "private",
          "filters": {},
          "metadata": {},
          "userId": "00000000-0000-0000-0000-000000000000",
          "createdAt": "0001-01-01T00:00:00Z",
          "updatedAt": "0001-01-01T00:00:00Z",
          "deletedAt": null
        },
        "required": [
          "id",
          "name",
          "visibility",
          "userId",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Unique identifier for the view.",
            "x-order": 1,
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "name": {
            "type": "string",
            "description": "Display name of the view.",
            "maxLength": 255,
            "minLength": 1,
            "x-order": 2,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name"
            }
          },
          "visibility": {
            "description": "Who may view the view. public is view-only; editing is reported by canEdit.",
            "x-order": 3,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "visibility",
              "json": "visibility"
            },
            "type": "string",
            "enum": [
              "private",
              "public",
              "published"
            ]
          },
          "filters": {
            "description": "Filter configuration that defines which resources this view displays.",
            "x-go-type-skip-optional-pointer": true,
            "x-order": 4,
            "x-oapi-codegen-extra-tags": {
              "db": "filters",
              "json": "filters"
            },
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "k8sclusterIds": {
                "type": "array",
                "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                "items": {
                  "type": "string",
                  "format": "uuid"
                }
              },
              "kinds": {
                "type": "array",
                "description": "Resource kinds included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "models": {
                "type": "array",
                "description": "Meshery models included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "namespaces": {
                "type": "array",
                "description": "Kubernetes namespaces included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "labels": {
                "type": "array",
                "description": "Label selectors in key=value form.",
                "items": {
                  "type": "string"
                }
              },
              "search": {
                "type": "string",
                "description": "Optional text used to filter resources in the view.",
                "maxLength": 255
              }
            },
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "metadata": {
            "type": "object",
            "additionalProperties": true,
            "description": "Additional metadata associated with the view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 5,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata"
            }
          },
          "userId": {
            "description": "ID of the user who created the view.",
            "x-go-name": "UserID",
            "x-go-type-skip-optional-pointer": true,
            "x-order": 6,
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "userId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was created.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt"
            },
            "x-order": 7
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was last updated.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            },
            "x-order": 8
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-order": 9
          },
          "canEdit": {
            "type": "boolean",
            "readOnly": true,
            "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "json": "canEdit,omitempty"
            },
            "x-order": 10
          }
        }
      },
      "MesheryViewWithLocation": {
        "type": "object",
        "description": "A view enriched with the workspace and organization it belongs to.",
        "required": [
          "workspaceId",
          "organizationId"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            },
            "x-go-type-name": "GeneralId",
            "x-go-type-skip-optional-pointer": true
          },
          "name": {
            "type": "string",
            "description": "Display name of the view.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name,omitempty"
            }
          },
          "visibility": {
            "description": "Who may view the view. public is view-only.",
            "x-oapi-codegen-extra-tags": {
              "db": "visibility",
              "json": "visibility,omitempty"
            },
            "type": "string",
            "enum": [
              "private",
              "public",
              "published"
            ],
            "x-go-type-skip-optional-pointer": true
          },
          "filters": {
            "description": "Filter configuration for this view.",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "filters",
              "json": "filters,omitempty"
            },
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "k8sclusterIds": {
                "type": "array",
                "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                "items": {
                  "type": "string",
                  "format": "uuid"
                }
              },
              "kinds": {
                "type": "array",
                "description": "Resource kinds included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "models": {
                "type": "array",
                "description": "Meshery models included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "namespaces": {
                "type": "array",
                "description": "Kubernetes namespaces included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "labels": {
                "type": "array",
                "description": "Label selectors in key=value form.",
                "items": {
                  "type": "string"
                }
              },
              "search": {
                "type": "string",
                "description": "Optional text used to filter resources in the view.",
                "maxLength": 255
              }
            },
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "metadata": {
            "type": "object",
            "additionalProperties": true,
            "description": "Metadata associated with the view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata,omitempty"
            }
          },
          "userId": {
            "description": "ID of the user who created the view.",
            "x-go-name": "UserID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "userId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "workspaceName": {
            "type": "string",
            "description": "Name of the workspace this view belongs to.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_name",
              "json": "workspaceName,omitempty"
            }
          },
          "workspaceId": {
            "description": "ID of the workspace this view belongs to.",
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "organizationId": {
            "description": "ID of the organization this view belongs to.",
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id",
              "json": "organizationId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "organizationName": {
            "type": "string",
            "description": "Name of the organization this view belongs to.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_name",
              "json": "organizationName,omitempty"
            }
          },
          "canEdit": {
            "type": "boolean",
            "readOnly": true,
            "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "json": "canEdit,omitempty"
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was created.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt"
            }
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was last updated.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            }
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt,omitempty"
            }
          }
        }
      },
      "ViewPayload": {
        "type": "object",
        "description": "Payload for creating a view.",
        "required": [
          "name"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Display name of the view.",
            "maxLength": 255,
            "minLength": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "filters": {
            "description": "Filter configuration for this view.",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "filters,omitempty"
            },
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "k8sclusterIds": {
                "type": "array",
                "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                "items": {
                  "type": "string",
                  "format": "uuid"
                }
              },
              "kinds": {
                "type": "array",
                "description": "Resource kinds included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "models": {
                "type": "array",
                "description": "Meshery models included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "namespaces": {
                "type": "array",
                "description": "Kubernetes namespaces included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "labels": {
                "type": "array",
                "description": "Label selectors in key=value form.",
                "items": {
                  "type": "string"
                }
              },
              "search": {
                "type": "string",
                "description": "Optional text used to filter resources in the view.",
                "maxLength": 255
              }
            },
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "visibility": {
            "description": "Who may view the view. public is view-only.",
            "x-oapi-codegen-extra-tags": {
              "json": "visibility,omitempty"
            },
            "type": "string",
            "enum": [
              "private",
              "public",
              "published"
            ],
            "x-go-type-skip-optional-pointer": true
          },
          "metadata": {
            "type": "object",
            "additionalProperties": true,
            "description": "Metadata associated with the view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata,omitempty"
            }
          }
        }
      },
      "ViewUpdatePayload": {
        "type": "object",
        "additionalProperties": false,
        "minProperties": 1,
        "description": "Partial update of a view. Send at least one property. An omitted property keeps its stored value, so changing only the visibility sends only visibility, and an empty filters or metadata object clears it.",
        "properties": {
          "name": {
            "type": "string",
            "description": "New display name of the view.",
            "maxLength": 255,
            "minLength": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "filters": {
            "description": "New filter configuration for this view.",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "filters,omitzero"
            },
            "type": "object",
            "additionalProperties": true,
            "properties": {
              "k8sclusterIds": {
                "type": "array",
                "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                "items": {
                  "type": "string",
                  "format": "uuid"
                }
              },
              "kinds": {
                "type": "array",
                "description": "Resource kinds included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "models": {
                "type": "array",
                "description": "Meshery models included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "namespaces": {
                "type": "array",
                "description": "Kubernetes namespaces included in the view.",
                "items": {
                  "type": "string"
                }
              },
              "labels": {
                "type": "array",
                "description": "Label selectors in key=value form.",
                "items": {
                  "type": "string"
                }
              },
              "search": {
                "type": "string",
                "description": "Optional text used to filter resources in the view.",
                "maxLength": 255
              }
            },
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "visibility": {
            "description": "New visibility. public is view-only.",
            "x-oapi-codegen-extra-tags": {
              "json": "visibility,omitempty"
            },
            "type": "string",
            "enum": [
              "private",
              "public",
              "published"
            ],
            "x-go-type-skip-optional-pointer": true
          },
          "metadata": {
            "type": "object",
            "additionalProperties": true,
            "description": "New metadata of the view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata,omitzero"
            }
          }
        }
      },
      "ContentSharePayload": {
        "type": "object",
        "description": "Payload for sharing a view with one or more recipients by email. The\nwire format matches the canonical design share payload\n(`design.ContentSharePayload` in `v1beta2/design`), restricted to the\n`view` content type since that is all this endpoint accepts.\n",
        "required": [
          "contentId",
          "contentType",
          "emails",
          "share"
        ],
        "properties": {
          "contentId": {
            "description": "Identifier of the view being shared.",
            "x-oapi-codegen-extra-tags": {
              "json": "contentId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "contentType": {
            "type": "string",
            "description": "The kind of content being shared. Only `view` is accepted on this\nendpoint.\n",
            "enum": [
              "view"
            ],
            "x-oapi-codegen-extra-tags": {
              "json": "contentType"
            }
          },
          "emails": {
            "type": "array",
            "description": "Email addresses of the recipients to share this view with.",
            "items": {
              "type": "string",
              "format": "email"
            }
          },
          "share": {
            "type": "boolean",
            "description": "When true, flip the view's visibility to public (view-only) and send\ninvitation emails to the recipients. When false, revert visibility to private.\n"
          }
        }
      },
      "MesheryViewPage": {
        "type": "object",
        "description": "Paginated list of views with location enrichment.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "views": {
            "type": "array",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "MesheryViewWithLocation",
              "type": "object",
              "description": "A view enriched with the workspace and organization it belongs to.",
              "required": [
                "workspaceId",
                "organizationId"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  },
                  "x-go-type-name": "GeneralId",
                  "x-go-type-skip-optional-pointer": true
                },
                "name": {
                  "type": "string",
                  "description": "Display name of the view.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "name",
                    "json": "name,omitempty"
                  }
                },
                "visibility": {
                  "description": "Who may view the view. public is view-only.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "visibility",
                    "json": "visibility,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "private",
                    "public",
                    "published"
                  ],
                  "x-go-type-skip-optional-pointer": true
                },
                "filters": {
                  "description": "Filter configuration for this view.",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "filters",
                    "json": "filters,omitempty"
                  },
                  "type": "object",
                  "additionalProperties": true,
                  "properties": {
                    "k8sclusterIds": {
                      "type": "array",
                      "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                      "items": {
                        "type": "string",
                        "format": "uuid"
                      }
                    },
                    "kinds": {
                      "type": "array",
                      "description": "Resource kinds included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "models": {
                      "type": "array",
                      "description": "Meshery models included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "namespaces": {
                      "type": "array",
                      "description": "Kubernetes namespaces included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "labels": {
                      "type": "array",
                      "description": "Label selectors in key=value form.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "search": {
                      "type": "string",
                      "description": "Optional text used to filter resources in the view.",
                      "maxLength": 255
                    }
                  },
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  }
                },
                "metadata": {
                  "type": "object",
                  "additionalProperties": true,
                  "description": "Metadata associated with the view.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata",
                    "json": "metadata,omitempty"
                  }
                },
                "userId": {
                  "description": "ID of the user who created the view.",
                  "x-go-name": "UserID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner",
                    "json": "userId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "workspaceName": {
                  "type": "string",
                  "description": "Name of the workspace this view belongs to.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_name",
                    "json": "workspaceName,omitempty"
                  }
                },
                "workspaceId": {
                  "description": "ID of the workspace this view belongs to.",
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "organizationId": {
                  "description": "ID of the organization this view belongs to.",
                  "x-go-name": "OrganizationID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organizationId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "organizationName": {
                  "type": "string",
                  "description": "Name of the organization this view belongs to.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_name",
                    "json": "organizationName,omitempty"
                  }
                },
                "canEdit": {
                  "type": "boolean",
                  "readOnly": true,
                  "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "json": "canEdit,omitempty"
                  }
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the view was created.",
                  "x-go-type": "time.Time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "json": "createdAt"
                  }
                },
                "updatedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the view was last updated.",
                  "x-go-type": "time.Time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt"
                  }
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt,omitempty"
                  }
                }
              }
            },
            "description": "Views in this page, enriched with workspace and organization context."
          }
        }
      }
    },
    "requestBodies": {
      "viewPayload": {
        "description": "Body for creating a view",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Payload for creating a view.",
              "required": [
                "name"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Display name of the view.",
                  "maxLength": 255,
                  "minLength": 1,
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty"
                  }
                },
                "filters": {
                  "description": "Filter configuration for this view.",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "filters,omitempty"
                  },
                  "type": "object",
                  "additionalProperties": true,
                  "properties": {
                    "k8sclusterIds": {
                      "type": "array",
                      "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                      "items": {
                        "type": "string",
                        "format": "uuid"
                      }
                    },
                    "kinds": {
                      "type": "array",
                      "description": "Resource kinds included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "models": {
                      "type": "array",
                      "description": "Meshery models included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "namespaces": {
                      "type": "array",
                      "description": "Kubernetes namespaces included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "labels": {
                      "type": "array",
                      "description": "Label selectors in key=value form.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "search": {
                      "type": "string",
                      "description": "Optional text used to filter resources in the view.",
                      "maxLength": 255
                    }
                  },
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  }
                },
                "visibility": {
                  "description": "Who may view the view. public is view-only.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "visibility,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "private",
                    "public",
                    "published"
                  ],
                  "x-go-type-skip-optional-pointer": true
                },
                "metadata": {
                  "type": "object",
                  "additionalProperties": true,
                  "description": "Metadata associated with the view.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "metadata,omitempty"
                  }
                }
              }
            }
          }
        }
      },
      "viewUpdatePayload": {
        "description": "The properties of a view to change",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "additionalProperties": false,
              "minProperties": 1,
              "description": "Partial update of a view. Send at least one property. An omitted property keeps its stored value, so changing only the visibility sends only visibility, and an empty filters or metadata object clears it.",
              "properties": {
                "name": {
                  "type": "string",
                  "description": "New display name of the view.",
                  "maxLength": 255,
                  "minLength": 1,
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty"
                  }
                },
                "filters": {
                  "description": "New filter configuration for this view.",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "filters,omitzero"
                  },
                  "type": "object",
                  "additionalProperties": true,
                  "properties": {
                    "k8sclusterIds": {
                      "type": "array",
                      "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                      "items": {
                        "type": "string",
                        "format": "uuid"
                      }
                    },
                    "kinds": {
                      "type": "array",
                      "description": "Resource kinds included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "models": {
                      "type": "array",
                      "description": "Meshery models included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "namespaces": {
                      "type": "array",
                      "description": "Kubernetes namespaces included in the view.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "labels": {
                      "type": "array",
                      "description": "Label selectors in key=value form.",
                      "items": {
                        "type": "string"
                      }
                    },
                    "search": {
                      "type": "string",
                      "description": "Optional text used to filter resources in the view.",
                      "maxLength": 255
                    }
                  },
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  }
                },
                "visibility": {
                  "description": "New visibility. public is view-only.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "visibility,omitempty"
                  },
                  "type": "string",
                  "enum": [
                    "private",
                    "public",
                    "published"
                  ],
                  "x-go-type-skip-optional-pointer": true
                },
                "metadata": {
                  "type": "object",
                  "additionalProperties": true,
                  "description": "New metadata of the view.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "metadata,omitzero"
                  }
                }
              }
            }
          }
        }
      },
      "contentSharePayload": {
        "description": "Body for sharing a view with recipients by email.",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Payload for sharing a view with one or more recipients by email. The\nwire format matches the canonical design share payload\n(`design.ContentSharePayload` in `v1beta2/design`), restricted to the\n`view` content type since that is all this endpoint accepts.\n",
              "required": [
                "contentId",
                "contentType",
                "emails",
                "share"
              ],
              "properties": {
                "contentId": {
                  "description": "Identifier of the view being shared.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "contentId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "contentType": {
                  "type": "string",
                  "description": "The kind of content being shared. Only `view` is accepted on this\nendpoint.\n",
                  "enum": [
                    "view"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "json": "contentType"
                  }
                },
                "emails": {
                  "type": "array",
                  "description": "Email addresses of the recipients to share this view with.",
                  "items": {
                    "type": "string",
                    "format": "email"
                  }
                },
                "share": {
                  "type": "boolean",
                  "description": "When true, flip the view's visibility to public (view-only) and send\ninvitation emails to the recipients. When false, revert visibility to private.\n"
                }
              }
            }
          }
        }
      }
    }
  },
  "paths": {
    "/api/content/views": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "createView",
        "summary": "Create a view",
        "description": "Creates a new view with the given filters and metadata.",
        "requestBody": {
          "description": "Body for creating a view",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating a view.",
                "required": [
                  "name"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Display name of the view.",
                    "maxLength": 255,
                    "minLength": 1,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name,omitempty"
                    }
                  },
                  "filters": {
                    "description": "Filter configuration for this view.",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "filters,omitempty"
                    },
                    "type": "object",
                    "additionalProperties": true,
                    "properties": {
                      "k8sclusterIds": {
                        "type": "array",
                        "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                        "items": {
                          "type": "string",
                          "format": "uuid"
                        }
                      },
                      "kinds": {
                        "type": "array",
                        "description": "Resource kinds included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "models": {
                        "type": "array",
                        "description": "Meshery models included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "namespaces": {
                        "type": "array",
                        "description": "Kubernetes namespaces included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "labels": {
                        "type": "array",
                        "description": "Label selectors in key=value form.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "search": {
                        "type": "string",
                        "description": "Optional text used to filter resources in the view.",
                        "maxLength": 255
                      }
                    },
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "visibility": {
                    "description": "Who may view the view. public is view-only.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "visibility,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "private",
                      "public",
                      "published"
                    ],
                    "x-go-type-skip-optional-pointer": true
                  },
                  "metadata": {
                    "type": "object",
                    "additionalProperties": true,
                    "description": "Metadata associated with the view.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Created view",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/view.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "MesheryView",
                  "description": "A saved view with filters and metadata that defines a customized perspective of Meshery resources. Learn more at https://docs.meshery.io/concepts/logical/views",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "name": "My Kubernetes View",
                    "visibility": "private",
                    "filters": {},
                    "metadata": {},
                    "userId": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "name",
                    "visibility",
                    "userId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Unique identifier for the view.",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the view.",
                      "maxLength": 255,
                      "minLength": 1,
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      }
                    },
                    "visibility": {
                      "description": "Who may view the view. public is view-only; editing is reported by canEdit.",
                      "x-order": 3,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "private",
                        "public",
                        "published"
                      ]
                    },
                    "filters": {
                      "description": "Filter configuration that defines which resources this view displays.",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 4,
                      "x-oapi-codegen-extra-tags": {
                        "db": "filters",
                        "json": "filters"
                      },
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "k8sclusterIds": {
                          "type": "array",
                          "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                          "items": {
                            "type": "string",
                            "format": "uuid"
                          }
                        },
                        "kinds": {
                          "type": "array",
                          "description": "Resource kinds included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "models": {
                          "type": "array",
                          "description": "Meshery models included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "namespaces": {
                          "type": "array",
                          "description": "Kubernetes namespaces included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "labels": {
                          "type": "array",
                          "description": "Label selectors in key=value form.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "search": {
                          "type": "string",
                          "description": "Optional text used to filter resources in the view.",
                          "maxLength": 255
                        }
                      },
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "additionalProperties": true,
                      "description": "Additional metadata associated with the view.",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 5,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "userId": {
                      "description": "ID of the user who created the view.",
                      "x-go-name": "UserID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 6,
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "userId"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was created.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was last updated.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 8
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 9
                    },
                    "canEdit": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "canEdit,omitempty"
                      },
                      "x-order": 10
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
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "getViews",
        "summary": "Get views",
        "description": "Returns a paginated list of views accessible to the user.",
        "parameters": [
          {
            "name": "search",
            "in": "query",
            "description": "Get responses that match search param value",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "order",
            "in": "query",
            "description": "Get ordered responses",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "page",
            "in": "query",
            "description": "Get responses by page",
            "schema": {
              "type": "integer",
              "minimum": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of responses to return per page. Canonical camelCase pagination parameter; prefer this over the deprecated all-lowercase `pagesize`.",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string for assignment and soft-delete filters.",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "shared",
            "in": "query",
            "description": "When true, include views shared with the user.",
            "required": false,
            "schema": {
              "type": "boolean"
            }
          },
          {
            "name": "visibility",
            "in": "query",
            "description": "Filter by visibility level (public, private).",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "orgId",
            "in": "query",
            "description": "Organization ID to scope the request.",
            "schema": {
              "type": "string"
            },
            "required": false
          },
          {
            "name": "userId",
            "in": "query",
            "description": "UUID of the user whose views to retrieve.",
            "schema": {
              "type": "string"
            },
            "required": false
          }
        ],
        "responses": {
          "200": {
            "description": "Views page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of views with location enrichment.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "views": {
                      "type": "array",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "MesheryViewWithLocation",
                        "type": "object",
                        "description": "A view enriched with the workspace and organization it belongs to.",
                        "required": [
                          "workspaceId",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            },
                            "x-go-type-name": "GeneralId",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "name": {
                            "type": "string",
                            "description": "Display name of the view.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name",
                              "json": "name,omitempty"
                            }
                          },
                          "visibility": {
                            "description": "Who may view the view. public is view-only.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "visibility",
                              "json": "visibility,omitempty"
                            },
                            "type": "string",
                            "enum": [
                              "private",
                              "public",
                              "published"
                            ],
                            "x-go-type-skip-optional-pointer": true
                          },
                          "filters": {
                            "description": "Filter configuration for this view.",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "filters",
                              "json": "filters,omitempty"
                            },
                            "type": "object",
                            "additionalProperties": true,
                            "properties": {
                              "k8sclusterIds": {
                                "type": "array",
                                "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                                "items": {
                                  "type": "string",
                                  "format": "uuid"
                                }
                              },
                              "kinds": {
                                "type": "array",
                                "description": "Resource kinds included in the view.",
                                "items": {
                                  "type": "string"
                                }
                              },
                              "models": {
                                "type": "array",
                                "description": "Meshery models included in the view.",
                                "items": {
                                  "type": "string"
                                }
                              },
                              "namespaces": {
                                "type": "array",
                                "description": "Kubernetes namespaces included in the view.",
                                "items": {
                                  "type": "string"
                                }
                              },
                              "labels": {
                                "type": "array",
                                "description": "Label selectors in key=value form.",
                                "items": {
                                  "type": "string"
                                }
                              },
                              "search": {
                                "type": "string",
                                "description": "Optional text used to filter resources in the view.",
                                "maxLength": 255
                              }
                            },
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            }
                          },
                          "metadata": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "Metadata associated with the view.",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata",
                              "json": "metadata,omitempty"
                            }
                          },
                          "userId": {
                            "description": "ID of the user who created the view.",
                            "x-go-name": "UserID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner",
                              "json": "userId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "workspaceName": {
                            "type": "string",
                            "description": "Name of the workspace this view belongs to.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_name",
                              "json": "workspaceName,omitempty"
                            }
                          },
                          "workspaceId": {
                            "description": "ID of the workspace this view belongs to.",
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "organizationId": {
                            "description": "ID of the organization this view belongs to.",
                            "x-go-name": "OrganizationID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "organizationName": {
                            "type": "string",
                            "description": "Name of the organization this view belongs to.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_name",
                              "json": "organizationName,omitempty"
                            }
                          },
                          "canEdit": {
                            "type": "boolean",
                            "readOnly": true,
                            "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "json": "canEdit,omitempty"
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the view was created.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "json": "createdAt"
                            }
                          },
                          "updatedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the view was last updated.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            }
                          }
                        }
                      },
                      "description": "Views in this page, enriched with workspace and organization context."
                    }
                  }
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
    "/api/content/view/share": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "shareView",
        "summary": "Share a view by email",
        "description": "Shares a view with a list of email addresses. When `share` is true, the\nview's visibility is flipped to public, which lets anyone with the link\nview it and nobody else edit it, and an invitation email is sent to\neach recipient. When `share` is false, visibility is reverted to\nprivate. Changing the sharing mode takes edit access to the view and\nthe share permission.\n",
        "requestBody": {
          "description": "Body for sharing a view with recipients by email.",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for sharing a view with one or more recipients by email. The\nwire format matches the canonical design share payload\n(`design.ContentSharePayload` in `v1beta2/design`), restricted to the\n`view` content type since that is all this endpoint accepts.\n",
                "required": [
                  "contentId",
                  "contentType",
                  "emails",
                  "share"
                ],
                "properties": {
                  "contentId": {
                    "description": "Identifier of the view being shared.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "contentId"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "contentType": {
                    "type": "string",
                    "description": "The kind of content being shared. Only `view` is accepted on this\nendpoint.\n",
                    "enum": [
                      "view"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "contentType"
                    }
                  },
                  "emails": {
                    "type": "array",
                    "description": "Email addresses of the recipients to share this view with.",
                    "items": {
                      "type": "string",
                      "format": "email"
                    }
                  },
                  "share": {
                    "type": "boolean",
                    "description": "When true, flip the view's visibility to public (view-only) and send\ninvitation emails to the recipients. When false, revert visibility to private.\n"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "View shared."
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
            "description": "Caller may not change how this view is shared."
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
          }
        }
      }
    },
    "/api/content/views/{viewId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "getViewById",
        "summary": "Get a view by ID",
        "description": "Returns a single view by its unique identifier.",
        "parameters": [
          {
            "name": "viewId",
            "in": "path",
            "description": "View ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "view_id",
                "json": "view_id"
              },
              "x-go-type-name": "ViewId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "View",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/view.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "MesheryView",
                  "description": "A saved view with filters and metadata that defines a customized perspective of Meshery resources. Learn more at https://docs.meshery.io/concepts/logical/views",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "name": "My Kubernetes View",
                    "visibility": "private",
                    "filters": {},
                    "metadata": {},
                    "userId": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "name",
                    "visibility",
                    "userId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Unique identifier for the view.",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the view.",
                      "maxLength": 255,
                      "minLength": 1,
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      }
                    },
                    "visibility": {
                      "description": "Who may view the view. public is view-only; editing is reported by canEdit.",
                      "x-order": 3,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "private",
                        "public",
                        "published"
                      ]
                    },
                    "filters": {
                      "description": "Filter configuration that defines which resources this view displays.",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 4,
                      "x-oapi-codegen-extra-tags": {
                        "db": "filters",
                        "json": "filters"
                      },
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "k8sclusterIds": {
                          "type": "array",
                          "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                          "items": {
                            "type": "string",
                            "format": "uuid"
                          }
                        },
                        "kinds": {
                          "type": "array",
                          "description": "Resource kinds included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "models": {
                          "type": "array",
                          "description": "Meshery models included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "namespaces": {
                          "type": "array",
                          "description": "Kubernetes namespaces included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "labels": {
                          "type": "array",
                          "description": "Label selectors in key=value form.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "search": {
                          "type": "string",
                          "description": "Optional text used to filter resources in the view.",
                          "maxLength": 255
                        }
                      },
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "additionalProperties": true,
                      "description": "Additional metadata associated with the view.",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 5,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "userId": {
                      "description": "ID of the user who created the view.",
                      "x-go-name": "UserID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 6,
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "userId"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was created.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was last updated.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 8
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 9
                    },
                    "canEdit": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "canEdit,omitempty"
                      },
                      "x-order": 10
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
          }
        }
      },
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "updateView",
        "summary": "Update a view",
        "description": "Changes the sent properties of a view and keeps the others. Takes edit access to the view; changing its visibility is sharing it.",
        "parameters": [
          {
            "name": "viewId",
            "in": "path",
            "description": "View ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "view_id",
                "json": "view_id"
              },
              "x-go-type-name": "ViewId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "requestBody": {
          "description": "The properties of a view to change",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "minProperties": 1,
                "description": "Partial update of a view. Send at least one property. An omitted property keeps its stored value, so changing only the visibility sends only visibility, and an empty filters or metadata object clears it.",
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "New display name of the view.",
                    "maxLength": 255,
                    "minLength": 1,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name,omitempty"
                    }
                  },
                  "filters": {
                    "description": "New filter configuration for this view.",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "filters,omitzero"
                    },
                    "type": "object",
                    "additionalProperties": true,
                    "properties": {
                      "k8sclusterIds": {
                        "type": "array",
                        "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                        "items": {
                          "type": "string",
                          "format": "uuid"
                        }
                      },
                      "kinds": {
                        "type": "array",
                        "description": "Resource kinds included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "models": {
                        "type": "array",
                        "description": "Meshery models included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "namespaces": {
                        "type": "array",
                        "description": "Kubernetes namespaces included in the view.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "labels": {
                        "type": "array",
                        "description": "Label selectors in key=value form.",
                        "items": {
                          "type": "string"
                        }
                      },
                      "search": {
                        "type": "string",
                        "description": "Optional text used to filter resources in the view.",
                        "maxLength": 255
                      }
                    },
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "visibility": {
                    "description": "New visibility. public is view-only.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "visibility,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "private",
                      "public",
                      "published"
                    ],
                    "x-go-type-skip-optional-pointer": true
                  },
                  "metadata": {
                    "type": "object",
                    "additionalProperties": true,
                    "description": "New metadata of the view.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata,omitzero"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Updated view",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/view.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "MesheryView",
                  "description": "A saved view with filters and metadata that defines a customized perspective of Meshery resources. Learn more at https://docs.meshery.io/concepts/logical/views",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "name": "My Kubernetes View",
                    "visibility": "private",
                    "filters": {},
                    "metadata": {},
                    "userId": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "name",
                    "visibility",
                    "userId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Unique identifier for the view.",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "name": {
                      "type": "string",
                      "description": "Display name of the view.",
                      "maxLength": 255,
                      "minLength": 1,
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      }
                    },
                    "visibility": {
                      "description": "Who may view the view. public is view-only; editing is reported by canEdit.",
                      "x-order": 3,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "private",
                        "public",
                        "published"
                      ]
                    },
                    "filters": {
                      "description": "Filter configuration that defines which resources this view displays.",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 4,
                      "x-oapi-codegen-extra-tags": {
                        "db": "filters",
                        "json": "filters"
                      },
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "k8sclusterIds": {
                          "type": "array",
                          "description": "Kubernetes cluster UUIDs included in the view. Uses the canonical Ids spelling.",
                          "items": {
                            "type": "string",
                            "format": "uuid"
                          }
                        },
                        "kinds": {
                          "type": "array",
                          "description": "Resource kinds included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "models": {
                          "type": "array",
                          "description": "Meshery models included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "namespaces": {
                          "type": "array",
                          "description": "Kubernetes namespaces included in the view.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "labels": {
                          "type": "array",
                          "description": "Label selectors in key=value form.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "search": {
                          "type": "string",
                          "description": "Optional text used to filter resources in the view.",
                          "maxLength": 255
                        }
                      },
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "additionalProperties": true,
                      "description": "Additional metadata associated with the view.",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 5,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "userId": {
                      "description": "ID of the user who created the view.",
                      "x-go-name": "UserID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 6,
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "userId"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was created.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was last updated.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 8
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 9
                    },
                    "canEdit": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "canEdit,omitempty"
                      },
                      "x-order": 10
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
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "views"
        ],
        "operationId": "deleteView",
        "summary": "Delete a view",
        "description": "Soft-deletes a view by its unique identifier.",
        "parameters": [
          {
            "name": "viewId",
            "in": "path",
            "description": "View ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "view_id",
                "json": "view_id"
              },
              "x-go-type-name": "ViewId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "View deleted"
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
  }
};

export default ViewSchema;
