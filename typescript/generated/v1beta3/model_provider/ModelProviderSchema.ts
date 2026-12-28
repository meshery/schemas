/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ModelProviderSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "ModelProvider",
    "description": "OpenAPI schema for bring-your-own-model. An organization registers its own account with an AI model provider, and members generate text through it without seeing the credential. The connections are kept on a per-organization model-provider environment. The contract is docs/model-provider-connection-contract.md.",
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
      "name": "ModelProviders",
      "description": "Operations on an organization's own model-provider connections."
    }
  ],
  "paths": {
    "/api/orgs/{orgId}/environments/model-provider": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "getModelProviderEnvironment",
        "summary": "Get the model-provider environment",
        "description": "Returns the organization's `model-provider` environment. A `404` is the ordinary answer for an organization that has not set one up.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The organization's model-provider environment.",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/environment.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Environment",
                  "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "schemaVersion": "environments.meshery.io/v1beta3",
                    "name": "Production Environment",
                    "description": "Connections and credentials for the production cluster.",
                    "purpose": "user",
                    "organizationId": "00000000-0000-0000-0000-000000000000",
                    "owner": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "metadata": {},
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "description",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "ID",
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
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the environment conforms.",
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "json": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "environments.meshery.io/v1beta3",
                      "type": "string",
                      "minLength": 2,
                      "maxLength": 100,
                      "pattern": "^([a-z][a-z0-9.-]*\\/)?v(alpha|beta|[0-9]+(alpha[0-9]*|beta[0-9]*|rc[0-9]*)?)([.-][a-z0-9]+)*$",
                      "example": [
                        "v1",
                        "v1alpha1",
                        "v2beta3",
                        "v1.custom-suffix",
                        "models.meshery.io/v1beta1",
                        "capability.meshery.io/v1alpha1"
                      ]
                    },
                    "name": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      },
                      "x-order": 3,
                      "type": "string",
                      "maxLength": 100,
                      "description": "Environment name"
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description"
                      },
                      "x-order": 4,
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Environment description"
                    },
                    "organizationId": {
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 5,
                      "description": "Environment organization ID",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 6,
                      "description": "Environment owner",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the environment was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "metadata": {
                      "description": "Additional metadata associated with the environment.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "x-order": 8,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object"
                    },
                    "updatedAt": {
                      "description": "Timestamp when the environment was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 9,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                      "nullable": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-go-type": "core.NullTime",
                      "x-go-import": "database/sql",
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "purpose": {
                      "type": "string",
                      "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. `model-provider` designates the environment the platform provisions to hold an organization's bring-your-own model-provider connections; it is privileged, and it is not `administrative`. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as privileged: test for the privileged value a resolver needs explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, `model-provider`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot give an environment a privileged purpose. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to give one a privileged purpose.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                      "enum": [
                        "user",
                        "administrative",
                        "model-provider"
                      ],
                      "x-enum-varnames": [
                        "EnvironmentPurposeUser",
                        "EnvironmentPurposeAdministrative",
                        "EnvironmentPurposeModelProvider"
                      ],
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "purpose",
                        "gorm": "not null;default:user",
                        "json": "purpose,omitempty"
                      },
                      "x-order": 11
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
        }
      },
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "createModelProviderEnvironment",
        "summary": "Create the model-provider environment",
        "description": "Creates the environment that holds the organization's model-provider connections, or returns the live one. The server sets its `purpose` to `model-provider`; the request has no body, so a caller cannot choose it.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The existing environment, when one has already been created.",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/environment.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Environment",
                  "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "schemaVersion": "environments.meshery.io/v1beta3",
                    "name": "Production Environment",
                    "description": "Connections and credentials for the production cluster.",
                    "purpose": "user",
                    "organizationId": "00000000-0000-0000-0000-000000000000",
                    "owner": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "metadata": {},
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "description",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "ID",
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
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the environment conforms.",
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "json": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "environments.meshery.io/v1beta3",
                      "type": "string",
                      "minLength": 2,
                      "maxLength": 100,
                      "pattern": "^([a-z][a-z0-9.-]*\\/)?v(alpha|beta|[0-9]+(alpha[0-9]*|beta[0-9]*|rc[0-9]*)?)([.-][a-z0-9]+)*$",
                      "example": [
                        "v1",
                        "v1alpha1",
                        "v2beta3",
                        "v1.custom-suffix",
                        "models.meshery.io/v1beta1",
                        "capability.meshery.io/v1alpha1"
                      ]
                    },
                    "name": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      },
                      "x-order": 3,
                      "type": "string",
                      "maxLength": 100,
                      "description": "Environment name"
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description"
                      },
                      "x-order": 4,
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Environment description"
                    },
                    "organizationId": {
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 5,
                      "description": "Environment organization ID",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 6,
                      "description": "Environment owner",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the environment was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "metadata": {
                      "description": "Additional metadata associated with the environment.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "x-order": 8,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object"
                    },
                    "updatedAt": {
                      "description": "Timestamp when the environment was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 9,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                      "nullable": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-go-type": "core.NullTime",
                      "x-go-import": "database/sql",
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "purpose": {
                      "type": "string",
                      "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. `model-provider` designates the environment the platform provisions to hold an organization's bring-your-own model-provider connections; it is privileged, and it is not `administrative`. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as privileged: test for the privileged value a resolver needs explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, `model-provider`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot give an environment a privileged purpose. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to give one a privileged purpose.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                      "enum": [
                        "user",
                        "administrative",
                        "model-provider"
                      ],
                      "x-enum-varnames": [
                        "EnvironmentPurposeUser",
                        "EnvironmentPurposeAdministrative",
                        "EnvironmentPurposeModelProvider"
                      ],
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "purpose",
                        "gorm": "not null;default:user",
                        "json": "purpose,omitempty"
                      },
                      "x-order": 11
                    }
                  }
                }
              }
            }
          },
          "201": {
            "description": "The created environment.",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/environment.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Environment",
                  "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "schemaVersion": "environments.meshery.io/v1beta3",
                    "name": "Production Environment",
                    "description": "Connections and credentials for the production cluster.",
                    "purpose": "user",
                    "organizationId": "00000000-0000-0000-0000-000000000000",
                    "owner": "00000000-0000-0000-0000-000000000000",
                    "createdAt": "0001-01-01T00:00:00Z",
                    "metadata": {},
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "description",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "ID",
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
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the environment conforms.",
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "json": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "environments.meshery.io/v1beta3",
                      "type": "string",
                      "minLength": 2,
                      "maxLength": 100,
                      "pattern": "^([a-z][a-z0-9.-]*\\/)?v(alpha|beta|[0-9]+(alpha[0-9]*|beta[0-9]*|rc[0-9]*)?)([.-][a-z0-9]+)*$",
                      "example": [
                        "v1",
                        "v1alpha1",
                        "v2beta3",
                        "v1.custom-suffix",
                        "models.meshery.io/v1beta1",
                        "capability.meshery.io/v1alpha1"
                      ]
                    },
                    "name": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      },
                      "x-order": 3,
                      "type": "string",
                      "maxLength": 100,
                      "description": "Environment name"
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description"
                      },
                      "x-order": 4,
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Environment description"
                    },
                    "organizationId": {
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 5,
                      "description": "Environment organization ID",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 6,
                      "description": "Environment owner",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the environment was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 7,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "metadata": {
                      "description": "Additional metadata associated with the environment.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "x-order": 8,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object"
                    },
                    "updatedAt": {
                      "description": "Timestamp when the environment was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 9,
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                      "nullable": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-go-type": "core.NullTime",
                      "x-go-import": "database/sql",
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "purpose": {
                      "type": "string",
                      "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. `model-provider` designates the environment the platform provisions to hold an organization's bring-your-own model-provider connections; it is privileged, and it is not `administrative`. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as privileged: test for the privileged value a resolver needs explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, `model-provider`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot give an environment a privileged purpose. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to give one a privileged purpose.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                      "enum": [
                        "user",
                        "administrative",
                        "model-provider"
                      ],
                      "x-enum-varnames": [
                        "EnvironmentPurposeUser",
                        "EnvironmentPurposeAdministrative",
                        "EnvironmentPurposeModelProvider"
                      ],
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "purpose",
                        "gorm": "not null;default:user",
                        "json": "purpose,omitempty"
                      },
                      "x-order": 11
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
        }
      },
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "deleteModelProviderEnvironment",
        "summary": "Delete the model-provider environment",
        "description": "Deletes the environment together with every connection on it and their stored credentials. The organization's identity providers and mail relay are kept elsewhere and are not touched. Deleting when there is no environment also answers `204`.\nSend `environmentId`, the environment the person agreed to delete, so that a repeated request cannot delete one created since. When the organization's environment is another one, the answer is `409` and nothing is deleted. When there is no environment, the answer stays `204` even with `environmentId`, so repeating a delete that already succeeded remains idempotent.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "environmentId",
            "in": "query",
            "description": "ID of the model-provider environment to delete. When the organization's live environment is another one, the answer is `409` and nothing is deleted. When there is no live environment, the answer is `204`.",
            "required": false,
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
        ],
        "responses": {
          "204": {
            "description": "The organization has no model-provider environment."
          },
          "400": {
            "description": "Invalid request body or request param",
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
          "409": {
            "description": "The organization's model-provider environment is not the one named in `environmentId`. Nothing was deleted.",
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
        }
      }
    },
    "/api/orgs/{orgId}/environments/model-provider/connections": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "listModelProviderConnections",
        "summary": "List model-provider connections",
        "description": "Returns every live connection of the organization, without credentials. The list is not paged. It is empty when there is no environment.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The organization's model-provider connections.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The model-provider connections of one organization.",
                  "required": [
                    "connections"
                  ],
                  "properties": {
                    "connections": {
                      "type": "array",
                      "description": "The connections.",
                      "items": {
                        "title": "Model Provider Connection Schema",
                        "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "environmentId",
                          "name",
                          "kind",
                          "defaultModel",
                          "authMethod",
                          "status",
                          "credentialState",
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
                            "x-order": 2
                          },
                          "environmentId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "EnvironmentID",
                            "x-order": 3
                          },
                          "name": {
                            "type": "string",
                            "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-order": 4
                          },
                          "kind": {
                            "description": "Which model provider the connection calls. Fixed when the connection is created.",
                            "x-order": 5,
                            "type": "string",
                            "enum": [
                              "openai",
                              "anthropic",
                              "gemini",
                              "xai",
                              "meta",
                              "openai-compatible"
                            ],
                            "x-ts-const": "ModelProviderKinds",
                            "x-enum-varnames": [
                              "ModelProviderKindOpenai",
                              "ModelProviderKindAnthropic",
                              "ModelProviderKindGemini",
                              "ModelProviderKindXai",
                              "ModelProviderKindMeta",
                              "ModelProviderKindOpenaiCompatible"
                            ],
                            "x-enumTitles": {
                              "openai": "OpenAI",
                              "anthropic": "Anthropic",
                              "gemini": "Google Gemini",
                              "xai": "xAI (Grok, Cursor)",
                              "meta": "Meta",
                              "openai-compatible": "OpenAI-compatible endpoint"
                            },
                            "x-auth-methods": {
                              "openai": [
                                "api_key"
                              ],
                              "anthropic": [
                                "api_key"
                              ],
                              "gemini": [
                                "api_key",
                                "oauth"
                              ],
                              "xai": [
                                "api_key",
                                "oauth"
                              ],
                              "meta": [
                                "api_key"
                              ],
                              "openai-compatible": [
                                "api_key"
                              ]
                            }
                          },
                          "defaultModel": {
                            "type": "string",
                            "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-order": 6
                          },
                          "baseUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
                            "maxLength": 2048,
                            "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                            "x-go-name": "BaseURL",
                            "x-order": 7
                          },
                          "authMethod": {
                            "description": "Which kind of credential the connection holds.",
                            "x-order": 8,
                            "type": "string",
                            "enum": [
                              "api_key",
                              "oauth"
                            ],
                            "x-ts-const": "ModelProviderAuthMethods",
                            "x-enum-varnames": [
                              "ModelProviderAuthMethodAPIKey",
                              "ModelProviderAuthMethodOauth"
                            ]
                          },
                          "status": {
                            "description": "Result of the last verification.",
                            "x-order": 9,
                            "type": "string",
                            "enum": [
                              "registered",
                              "connected",
                              "disconnected"
                            ],
                            "x-ts-const": "ModelProviderConnectionStatuses",
                            "x-enum-varnames": [
                              "ModelProviderConnectionStatusRegistered",
                              "ModelProviderConnectionStatusConnected",
                              "ModelProviderConnectionStatusDisconnected"
                            ]
                          },
                          "verifiedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
                            "x-order": 10
                          },
                          "lastFailure": {
                            "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
                            "x-order": 11,
                            "type": "string",
                            "enum": [
                              "auth_invalid",
                              "credential_expired",
                              "credential_revoked",
                              "permission_denied",
                              "rate_limited",
                              "quota_exceeded",
                              "model_not_found",
                              "invalid_request",
                              "content_filtered",
                              "context_length_exceeded",
                              "provider_unavailable",
                              "timeout",
                              "network_error",
                              "unknown"
                            ],
                            "x-ts-const": "ModelProviderFailures",
                            "x-enum-varnames": [
                              "ModelProviderFailureAuthInvalid",
                              "ModelProviderFailureCredentialExpired",
                              "ModelProviderFailureCredentialRevoked",
                              "ModelProviderFailurePermissionDenied",
                              "ModelProviderFailureRateLimited",
                              "ModelProviderFailureQuotaExceeded",
                              "ModelProviderFailureModelNotFound",
                              "ModelProviderFailureInvalidRequest",
                              "ModelProviderFailureContentFiltered",
                              "ModelProviderFailureContextLengthExceeded",
                              "ModelProviderFailureProviderUnavailable",
                              "ModelProviderFailureTimeout",
                              "ModelProviderFailureNetworkError",
                              "ModelProviderFailureUnknown"
                            ],
                            "x-enumDescriptions": {
                              "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                              "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                              "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                              "permission_denied": "The credential is valid but may not do this, such as use this model.",
                              "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                              "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                              "model_not_found": "The provider has no such model for this credential.",
                              "invalid_request": "The provider refused the request as malformed or unsupported.",
                              "content_filtered": "The provider's content policy stopped the request or the answer.",
                              "context_length_exceeded": "The messages are longer than the model accepts.",
                              "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                              "timeout": "The provider did not answer in time. Retryable.",
                              "network_error": "The provider could not be reached. Retryable.",
                              "unknown": "A failure that fits no other value."
                            }
                          },
                          "credentialState": {
                            "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
                            "x-order": 12,
                            "type": "string",
                            "enum": [
                              "valid",
                              "expiring",
                              "expired",
                              "revoked",
                              "unknown"
                            ],
                            "x-ts-const": "ModelProviderCredentialStates",
                            "x-enum-varnames": [
                              "ModelProviderCredentialStateValid",
                              "ModelProviderCredentialStateExpiring",
                              "ModelProviderCredentialStateExpired",
                              "ModelProviderCredentialStateRevoked",
                              "ModelProviderCredentialStateUnknown"
                            ]
                          },
                          "credentialExpiresAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                            "x-order": 13
                          },
                          "quota": {
                            "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
                            "x-order": 14,
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "state",
                              "source"
                            ],
                            "properties": {
                              "state": {
                                "x-order": 1,
                                "type": "string",
                                "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                                "enum": [
                                  "ok",
                                  "low",
                                  "exhausted",
                                  "unknown"
                                ],
                                "x-ts-const": "ModelProviderQuotaStates",
                                "x-enum-varnames": [
                                  "ModelProviderQuotaStateOk",
                                  "ModelProviderQuotaStateLow",
                                  "ModelProviderQuotaStateExhausted",
                                  "ModelProviderQuotaStateUnknown"
                                ]
                              },
                              "source": {
                                "x-order": 2,
                                "type": "string",
                                "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                                "enum": [
                                  "provider_headers",
                                  "provider_error",
                                  "not_exposed"
                                ],
                                "x-enum-varnames": [
                                  "ModelProviderQuotaSourceProviderHeaders",
                                  "ModelProviderQuotaSourceProviderError",
                                  "ModelProviderQuotaSourceNotExposed"
                                ]
                              },
                              "requestsRemaining": {
                                "type": "integer",
                                "format": "int64",
                                "description": "Requests left in the current window.",
                                "minimum": 0,
                                "x-order": 3
                              },
                              "requestsLimit": {
                                "type": "integer",
                                "format": "int64",
                                "description": "Requests allowed in one window.",
                                "minimum": 0,
                                "x-order": 4
                              },
                              "tokensRemaining": {
                                "type": "integer",
                                "format": "int64",
                                "description": "Tokens left in the current window.",
                                "minimum": 0,
                                "x-order": 5
                              },
                              "tokensLimit": {
                                "type": "integer",
                                "format": "int64",
                                "description": "Tokens allowed in one window.",
                                "minimum": 0,
                                "x-order": 6
                              },
                              "resetAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the capacity is next restored.",
                                "x-order": 7
                              }
                            }
                          },
                          "warnings": {
                            "type": "array",
                            "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
                            "maxItems": 20,
                            "items": {
                              "type": "object",
                              "additionalProperties": false,
                              "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                              "required": [
                                "code"
                              ],
                              "properties": {
                                "code": {
                                  "x-order": 1,
                                  "type": "string",
                                  "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                                  "enum": [
                                    "quota_nearing_limit",
                                    "credential_expiring"
                                  ],
                                  "x-ts-const": "ModelProviderWarningCodes",
                                  "x-enum-varnames": [
                                    "ModelProviderWarningCodeQuotaNearingLimit",
                                    "ModelProviderWarningCodeCredentialExpiring"
                                  ]
                                }
                              }
                            },
                            "x-order": 15
                          },
                          "createdByUserId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "CreatedByUserID",
                            "x-order": 16
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the connection was created.",
                            "x-order": 17
                          },
                          "updatedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the connection was last updated.",
                            "x-order": 18
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "x-order": 19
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
        }
      },
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "createModelProviderConnection",
        "summary": "Create a model-provider connection",
        "description": "Stores a connection and its credential, creating the environment when the organization has none. The provider is not called: the new connection is `registered` until it is verified. An organization may have several connections, also of the same kind; only the name must be unique.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "The client-settable fields of a new connection.",
                "required": [
                  "name",
                  "kind",
                  "defaultModel",
                  "secret"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Name of the connection. Surrounding whitespace is removed. It must be unique among the organization's live connections, compared without case.",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "\\S",
                    "x-order": 1
                  },
                  "kind": {
                    "x-order": 2,
                    "type": "string",
                    "description": "Which model provider a connection calls. `xai` is the one kind for xAI, Grok and Cursor used through the same account; there is no `grok` or `cursor` kind. `openai-compatible` is any public https endpoint that speaks the OpenAI API, and is the only kind with a `baseUrl`. `x-enumTitles` holds the name to show a person, and `x-auth-methods` the credentials each kind supports.",
                    "enum": [
                      "openai",
                      "anthropic",
                      "gemini",
                      "xai",
                      "meta",
                      "openai-compatible"
                    ],
                    "x-ts-const": "ModelProviderKinds",
                    "x-enum-varnames": [
                      "ModelProviderKindOpenai",
                      "ModelProviderKindAnthropic",
                      "ModelProviderKindGemini",
                      "ModelProviderKindXai",
                      "ModelProviderKindMeta",
                      "ModelProviderKindOpenaiCompatible"
                    ],
                    "x-enumTitles": {
                      "openai": "OpenAI",
                      "anthropic": "Anthropic",
                      "gemini": "Google Gemini",
                      "xai": "xAI (Grok, Cursor)",
                      "meta": "Meta",
                      "openai-compatible": "OpenAI-compatible endpoint"
                    },
                    "x-auth-methods": {
                      "openai": [
                        "api_key"
                      ],
                      "anthropic": [
                        "api_key"
                      ],
                      "gemini": [
                        "api_key",
                        "oauth"
                      ],
                      "xai": [
                        "api_key",
                        "oauth"
                      ],
                      "meta": [
                        "api_key"
                      ],
                      "openai-compatible": [
                        "api_key"
                      ]
                    }
                  },
                  "defaultModel": {
                    "type": "string",
                    "description": "Model used when a generate call names none. Free-form: it is not checked against the provider's list.",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "\\S",
                    "x-order": 3
                  },
                  "baseUrl": {
                    "type": "string",
                    "format": "uri",
                    "description": "Base URL of the endpoint, `https` only and publicly reachable, with no user name, query or fragment. Required when `kind` is `openai-compatible` and refused with `400` for every other kind; the server enforces this, the schema does not.",
                    "maxLength": 2048,
                    "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                    "x-go-name": "BaseURL",
                    "x-order": 4
                  },
                  "secret": {
                    "type": "string",
                    "description": "The API key. Write-only: no response carries it, masked or not. The placeholder `***` is refused.",
                    "minLength": 1,
                    "maxLength": 4096,
                    "not": {
                      "enum": [
                        "***"
                      ]
                    },
                    "x-order": 5
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "The created connection.",
            "content": {
              "application/json": {
                "schema": {
                  "title": "Model Provider Connection Schema",
                  "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "environmentId",
                    "name",
                    "kind",
                    "defaultModel",
                    "authMethod",
                    "status",
                    "credentialState",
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
                      "x-order": 2
                    },
                    "environmentId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "EnvironmentID",
                      "x-order": 3
                    },
                    "name": {
                      "type": "string",
                      "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 4
                    },
                    "kind": {
                      "description": "Which model provider the connection calls. Fixed when the connection is created.",
                      "x-order": 5,
                      "type": "string",
                      "enum": [
                        "openai",
                        "anthropic",
                        "gemini",
                        "xai",
                        "meta",
                        "openai-compatible"
                      ],
                      "x-ts-const": "ModelProviderKinds",
                      "x-enum-varnames": [
                        "ModelProviderKindOpenai",
                        "ModelProviderKindAnthropic",
                        "ModelProviderKindGemini",
                        "ModelProviderKindXai",
                        "ModelProviderKindMeta",
                        "ModelProviderKindOpenaiCompatible"
                      ],
                      "x-enumTitles": {
                        "openai": "OpenAI",
                        "anthropic": "Anthropic",
                        "gemini": "Google Gemini",
                        "xai": "xAI (Grok, Cursor)",
                        "meta": "Meta",
                        "openai-compatible": "OpenAI-compatible endpoint"
                      },
                      "x-auth-methods": {
                        "openai": [
                          "api_key"
                        ],
                        "anthropic": [
                          "api_key"
                        ],
                        "gemini": [
                          "api_key",
                          "oauth"
                        ],
                        "xai": [
                          "api_key",
                          "oauth"
                        ],
                        "meta": [
                          "api_key"
                        ],
                        "openai-compatible": [
                          "api_key"
                        ]
                      }
                    },
                    "defaultModel": {
                      "type": "string",
                      "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 6
                    },
                    "baseUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
                      "maxLength": 2048,
                      "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                      "x-go-name": "BaseURL",
                      "x-order": 7
                    },
                    "authMethod": {
                      "description": "Which kind of credential the connection holds.",
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "api_key",
                        "oauth"
                      ],
                      "x-ts-const": "ModelProviderAuthMethods",
                      "x-enum-varnames": [
                        "ModelProviderAuthMethodAPIKey",
                        "ModelProviderAuthMethodOauth"
                      ]
                    },
                    "status": {
                      "description": "Result of the last verification.",
                      "x-order": 9,
                      "type": "string",
                      "enum": [
                        "registered",
                        "connected",
                        "disconnected"
                      ],
                      "x-ts-const": "ModelProviderConnectionStatuses",
                      "x-enum-varnames": [
                        "ModelProviderConnectionStatusRegistered",
                        "ModelProviderConnectionStatusConnected",
                        "ModelProviderConnectionStatusDisconnected"
                      ]
                    },
                    "verifiedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
                      "x-order": 10
                    },
                    "lastFailure": {
                      "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
                      "x-order": 11,
                      "type": "string",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "credentialState": {
                      "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
                      "x-order": 12,
                      "type": "string",
                      "enum": [
                        "valid",
                        "expiring",
                        "expired",
                        "revoked",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderCredentialStates",
                      "x-enum-varnames": [
                        "ModelProviderCredentialStateValid",
                        "ModelProviderCredentialStateExpiring",
                        "ModelProviderCredentialStateExpired",
                        "ModelProviderCredentialStateRevoked",
                        "ModelProviderCredentialStateUnknown"
                      ]
                    },
                    "credentialExpiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                      "x-order": 13
                    },
                    "quota": {
                      "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
                      "x-order": 14,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "state",
                        "source"
                      ],
                      "properties": {
                        "state": {
                          "x-order": 1,
                          "type": "string",
                          "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                          "enum": [
                            "ok",
                            "low",
                            "exhausted",
                            "unknown"
                          ],
                          "x-ts-const": "ModelProviderQuotaStates",
                          "x-enum-varnames": [
                            "ModelProviderQuotaStateOk",
                            "ModelProviderQuotaStateLow",
                            "ModelProviderQuotaStateExhausted",
                            "ModelProviderQuotaStateUnknown"
                          ]
                        },
                        "source": {
                          "x-order": 2,
                          "type": "string",
                          "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                          "enum": [
                            "provider_headers",
                            "provider_error",
                            "not_exposed"
                          ],
                          "x-enum-varnames": [
                            "ModelProviderQuotaSourceProviderHeaders",
                            "ModelProviderQuotaSourceProviderError",
                            "ModelProviderQuotaSourceNotExposed"
                          ]
                        },
                        "requestsRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests left in the current window.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "requestsLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests allowed in one window.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "tokensRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens left in the current window.",
                          "minimum": 0,
                          "x-order": 5
                        },
                        "tokensLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens allowed in one window.",
                          "minimum": 0,
                          "x-order": 6
                        },
                        "resetAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the capacity is next restored.",
                          "x-order": 7
                        }
                      }
                    },
                    "warnings": {
                      "type": "array",
                      "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
                      "maxItems": 20,
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                        "required": [
                          "code"
                        ],
                        "properties": {
                          "code": {
                            "x-order": 1,
                            "type": "string",
                            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                            "enum": [
                              "quota_nearing_limit",
                              "credential_expiring"
                            ],
                            "x-ts-const": "ModelProviderWarningCodes",
                            "x-enum-varnames": [
                              "ModelProviderWarningCodeQuotaNearingLimit",
                              "ModelProviderWarningCodeCredentialExpiring"
                            ]
                          }
                        }
                      },
                      "x-order": 15
                    },
                    "createdByUserId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "CreatedByUserID",
                      "x-order": 16
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 17
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
                      "x-order": 18
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 19
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
          "409": {
            "description": "A live connection of the organization already has this name, compared without case and without surrounding whitespace. Nothing was stored.",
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
        }
      }
    },
    "/api/orgs/{orgId}/environments/model-provider/connections/{connectionId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "getModelProviderConnection",
        "summary": "Get a model-provider connection",
        "description": "Returns the connection with the result of its last verification, without the credential.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "connectionId",
            "in": "path",
            "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The connection.",
            "content": {
              "application/json": {
                "schema": {
                  "title": "Model Provider Connection Schema",
                  "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "environmentId",
                    "name",
                    "kind",
                    "defaultModel",
                    "authMethod",
                    "status",
                    "credentialState",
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
                      "x-order": 2
                    },
                    "environmentId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "EnvironmentID",
                      "x-order": 3
                    },
                    "name": {
                      "type": "string",
                      "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 4
                    },
                    "kind": {
                      "description": "Which model provider the connection calls. Fixed when the connection is created.",
                      "x-order": 5,
                      "type": "string",
                      "enum": [
                        "openai",
                        "anthropic",
                        "gemini",
                        "xai",
                        "meta",
                        "openai-compatible"
                      ],
                      "x-ts-const": "ModelProviderKinds",
                      "x-enum-varnames": [
                        "ModelProviderKindOpenai",
                        "ModelProviderKindAnthropic",
                        "ModelProviderKindGemini",
                        "ModelProviderKindXai",
                        "ModelProviderKindMeta",
                        "ModelProviderKindOpenaiCompatible"
                      ],
                      "x-enumTitles": {
                        "openai": "OpenAI",
                        "anthropic": "Anthropic",
                        "gemini": "Google Gemini",
                        "xai": "xAI (Grok, Cursor)",
                        "meta": "Meta",
                        "openai-compatible": "OpenAI-compatible endpoint"
                      },
                      "x-auth-methods": {
                        "openai": [
                          "api_key"
                        ],
                        "anthropic": [
                          "api_key"
                        ],
                        "gemini": [
                          "api_key",
                          "oauth"
                        ],
                        "xai": [
                          "api_key",
                          "oauth"
                        ],
                        "meta": [
                          "api_key"
                        ],
                        "openai-compatible": [
                          "api_key"
                        ]
                      }
                    },
                    "defaultModel": {
                      "type": "string",
                      "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 6
                    },
                    "baseUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
                      "maxLength": 2048,
                      "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                      "x-go-name": "BaseURL",
                      "x-order": 7
                    },
                    "authMethod": {
                      "description": "Which kind of credential the connection holds.",
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "api_key",
                        "oauth"
                      ],
                      "x-ts-const": "ModelProviderAuthMethods",
                      "x-enum-varnames": [
                        "ModelProviderAuthMethodAPIKey",
                        "ModelProviderAuthMethodOauth"
                      ]
                    },
                    "status": {
                      "description": "Result of the last verification.",
                      "x-order": 9,
                      "type": "string",
                      "enum": [
                        "registered",
                        "connected",
                        "disconnected"
                      ],
                      "x-ts-const": "ModelProviderConnectionStatuses",
                      "x-enum-varnames": [
                        "ModelProviderConnectionStatusRegistered",
                        "ModelProviderConnectionStatusConnected",
                        "ModelProviderConnectionStatusDisconnected"
                      ]
                    },
                    "verifiedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
                      "x-order": 10
                    },
                    "lastFailure": {
                      "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
                      "x-order": 11,
                      "type": "string",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "credentialState": {
                      "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
                      "x-order": 12,
                      "type": "string",
                      "enum": [
                        "valid",
                        "expiring",
                        "expired",
                        "revoked",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderCredentialStates",
                      "x-enum-varnames": [
                        "ModelProviderCredentialStateValid",
                        "ModelProviderCredentialStateExpiring",
                        "ModelProviderCredentialStateExpired",
                        "ModelProviderCredentialStateRevoked",
                        "ModelProviderCredentialStateUnknown"
                      ]
                    },
                    "credentialExpiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                      "x-order": 13
                    },
                    "quota": {
                      "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
                      "x-order": 14,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "state",
                        "source"
                      ],
                      "properties": {
                        "state": {
                          "x-order": 1,
                          "type": "string",
                          "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                          "enum": [
                            "ok",
                            "low",
                            "exhausted",
                            "unknown"
                          ],
                          "x-ts-const": "ModelProviderQuotaStates",
                          "x-enum-varnames": [
                            "ModelProviderQuotaStateOk",
                            "ModelProviderQuotaStateLow",
                            "ModelProviderQuotaStateExhausted",
                            "ModelProviderQuotaStateUnknown"
                          ]
                        },
                        "source": {
                          "x-order": 2,
                          "type": "string",
                          "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                          "enum": [
                            "provider_headers",
                            "provider_error",
                            "not_exposed"
                          ],
                          "x-enum-varnames": [
                            "ModelProviderQuotaSourceProviderHeaders",
                            "ModelProviderQuotaSourceProviderError",
                            "ModelProviderQuotaSourceNotExposed"
                          ]
                        },
                        "requestsRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests left in the current window.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "requestsLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests allowed in one window.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "tokensRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens left in the current window.",
                          "minimum": 0,
                          "x-order": 5
                        },
                        "tokensLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens allowed in one window.",
                          "minimum": 0,
                          "x-order": 6
                        },
                        "resetAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the capacity is next restored.",
                          "x-order": 7
                        }
                      }
                    },
                    "warnings": {
                      "type": "array",
                      "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
                      "maxItems": 20,
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                        "required": [
                          "code"
                        ],
                        "properties": {
                          "code": {
                            "x-order": 1,
                            "type": "string",
                            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                            "enum": [
                              "quota_nearing_limit",
                              "credential_expiring"
                            ],
                            "x-ts-const": "ModelProviderWarningCodes",
                            "x-enum-varnames": [
                              "ModelProviderWarningCodeQuotaNearingLimit",
                              "ModelProviderWarningCodeCredentialExpiring"
                            ]
                          }
                        }
                      },
                      "x-order": 15
                    },
                    "createdByUserId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "CreatedByUserID",
                      "x-order": 16
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 17
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
                      "x-order": 18
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 19
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
        }
      },
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "updateModelProviderConnection",
        "summary": "Update a model-provider connection",
        "description": "Replaces the name, default model and base URL. An omitted `secret` keeps the stored credential, except that a changed `baseUrl` requires `secret` in the same request: without it the server answers `400` and changes nothing, so that a stored credential is never sent to a new host. Changing the base URL or the secret returns the connection to `registered` and clears its last verification.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "connectionId",
            "in": "path",
            "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
            "required": true,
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
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "The client-settable fields of an existing connection. It replaces them all, except that an omitted `secret` keeps the stored one. `kind` is absent because it cannot be changed.",
                "required": [
                  "name",
                  "defaultModel"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Name of the connection, under the same uniqueness rule as on create.",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "\\S",
                    "x-order": 1
                  },
                  "defaultModel": {
                    "type": "string",
                    "description": "Model used when a generate call names none.",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "\\S",
                    "x-order": 2
                  },
                  "baseUrl": {
                    "type": "string",
                    "format": "uri",
                    "description": "Base URL of the endpoint, under the same rules as on create. It is required for an `openai-compatible` connection even when it stays the same. A value that differs from the stored one requires `secret` in the same request; without it the server answers `400`.",
                    "maxLength": 2048,
                    "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                    "x-go-name": "BaseURL",
                    "x-order": 3
                  },
                  "secret": {
                    "type": "string",
                    "description": "A new API key. Omit it to keep the stored one, unless `baseUrl` changes. The placeholder `***` is refused.",
                    "minLength": 1,
                    "maxLength": 4096,
                    "not": {
                      "enum": [
                        "***"
                      ]
                    },
                    "x-order": 4
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The updated connection.",
            "content": {
              "application/json": {
                "schema": {
                  "title": "Model Provider Connection Schema",
                  "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "environmentId",
                    "name",
                    "kind",
                    "defaultModel",
                    "authMethod",
                    "status",
                    "credentialState",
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
                      "x-order": 2
                    },
                    "environmentId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "EnvironmentID",
                      "x-order": 3
                    },
                    "name": {
                      "type": "string",
                      "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 4
                    },
                    "kind": {
                      "description": "Which model provider the connection calls. Fixed when the connection is created.",
                      "x-order": 5,
                      "type": "string",
                      "enum": [
                        "openai",
                        "anthropic",
                        "gemini",
                        "xai",
                        "meta",
                        "openai-compatible"
                      ],
                      "x-ts-const": "ModelProviderKinds",
                      "x-enum-varnames": [
                        "ModelProviderKindOpenai",
                        "ModelProviderKindAnthropic",
                        "ModelProviderKindGemini",
                        "ModelProviderKindXai",
                        "ModelProviderKindMeta",
                        "ModelProviderKindOpenaiCompatible"
                      ],
                      "x-enumTitles": {
                        "openai": "OpenAI",
                        "anthropic": "Anthropic",
                        "gemini": "Google Gemini",
                        "xai": "xAI (Grok, Cursor)",
                        "meta": "Meta",
                        "openai-compatible": "OpenAI-compatible endpoint"
                      },
                      "x-auth-methods": {
                        "openai": [
                          "api_key"
                        ],
                        "anthropic": [
                          "api_key"
                        ],
                        "gemini": [
                          "api_key",
                          "oauth"
                        ],
                        "xai": [
                          "api_key",
                          "oauth"
                        ],
                        "meta": [
                          "api_key"
                        ],
                        "openai-compatible": [
                          "api_key"
                        ]
                      }
                    },
                    "defaultModel": {
                      "type": "string",
                      "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 6
                    },
                    "baseUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
                      "maxLength": 2048,
                      "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                      "x-go-name": "BaseURL",
                      "x-order": 7
                    },
                    "authMethod": {
                      "description": "Which kind of credential the connection holds.",
                      "x-order": 8,
                      "type": "string",
                      "enum": [
                        "api_key",
                        "oauth"
                      ],
                      "x-ts-const": "ModelProviderAuthMethods",
                      "x-enum-varnames": [
                        "ModelProviderAuthMethodAPIKey",
                        "ModelProviderAuthMethodOauth"
                      ]
                    },
                    "status": {
                      "description": "Result of the last verification.",
                      "x-order": 9,
                      "type": "string",
                      "enum": [
                        "registered",
                        "connected",
                        "disconnected"
                      ],
                      "x-ts-const": "ModelProviderConnectionStatuses",
                      "x-enum-varnames": [
                        "ModelProviderConnectionStatusRegistered",
                        "ModelProviderConnectionStatusConnected",
                        "ModelProviderConnectionStatusDisconnected"
                      ]
                    },
                    "verifiedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
                      "x-order": 10
                    },
                    "lastFailure": {
                      "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
                      "x-order": 11,
                      "type": "string",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "credentialState": {
                      "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
                      "x-order": 12,
                      "type": "string",
                      "enum": [
                        "valid",
                        "expiring",
                        "expired",
                        "revoked",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderCredentialStates",
                      "x-enum-varnames": [
                        "ModelProviderCredentialStateValid",
                        "ModelProviderCredentialStateExpiring",
                        "ModelProviderCredentialStateExpired",
                        "ModelProviderCredentialStateRevoked",
                        "ModelProviderCredentialStateUnknown"
                      ]
                    },
                    "credentialExpiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                      "x-order": 13
                    },
                    "quota": {
                      "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
                      "x-order": 14,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "state",
                        "source"
                      ],
                      "properties": {
                        "state": {
                          "x-order": 1,
                          "type": "string",
                          "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                          "enum": [
                            "ok",
                            "low",
                            "exhausted",
                            "unknown"
                          ],
                          "x-ts-const": "ModelProviderQuotaStates",
                          "x-enum-varnames": [
                            "ModelProviderQuotaStateOk",
                            "ModelProviderQuotaStateLow",
                            "ModelProviderQuotaStateExhausted",
                            "ModelProviderQuotaStateUnknown"
                          ]
                        },
                        "source": {
                          "x-order": 2,
                          "type": "string",
                          "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                          "enum": [
                            "provider_headers",
                            "provider_error",
                            "not_exposed"
                          ],
                          "x-enum-varnames": [
                            "ModelProviderQuotaSourceProviderHeaders",
                            "ModelProviderQuotaSourceProviderError",
                            "ModelProviderQuotaSourceNotExposed"
                          ]
                        },
                        "requestsRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests left in the current window.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "requestsLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests allowed in one window.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "tokensRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens left in the current window.",
                          "minimum": 0,
                          "x-order": 5
                        },
                        "tokensLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens allowed in one window.",
                          "minimum": 0,
                          "x-order": 6
                        },
                        "resetAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the capacity is next restored.",
                          "x-order": 7
                        }
                      }
                    },
                    "warnings": {
                      "type": "array",
                      "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
                      "maxItems": 20,
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                        "required": [
                          "code"
                        ],
                        "properties": {
                          "code": {
                            "x-order": 1,
                            "type": "string",
                            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                            "enum": [
                              "quota_nearing_limit",
                              "credential_expiring"
                            ],
                            "x-ts-const": "ModelProviderWarningCodes",
                            "x-enum-varnames": [
                              "ModelProviderWarningCodeQuotaNearingLimit",
                              "ModelProviderWarningCodeCredentialExpiring"
                            ]
                          }
                        }
                      },
                      "x-order": 15
                    },
                    "createdByUserId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "CreatedByUserID",
                      "x-order": 16
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 17
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
                      "x-order": 18
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "json": "deletedAt,omitempty"
                      },
                      "x-order": 19
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
          "409": {
            "description": "A live connection of the organization already has this name, compared without case and without surrounding whitespace. Nothing was stored.",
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
        }
      },
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "deleteModelProviderConnection",
        "summary": "Delete a model-provider connection",
        "description": "Deletes the connection and its stored credential. Its name can be used again.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "connectionId",
            "in": "path",
            "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
            "required": true,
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
        ],
        "responses": {
          "204": {
            "description": "The connection was deleted."
          },
          "400": {
            "description": "Invalid request body or request param",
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
        }
      }
    },
    "/api/orgs/{orgId}/environments/model-provider/connections/{connectionId}/verify": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "verifyModelProviderConnection",
        "summary": "Verify a model-provider connection",
        "description": "Calls the provider with the stored credential, records the result on the connection and returns it. A provider that refuses the credential or cannot be reached is a result, not an error: it answers `200` with a `status` of `disconnected` and a `failure`. No text is generated.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "connectionId",
            "in": "path",
            "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The result of the verification.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Result of verifying a connection.",
                  "required": [
                    "status",
                    "verifiedAt",
                    "credentialState",
                    "warnings"
                  ],
                  "properties": {
                    "status": {
                      "x-order": 1,
                      "type": "string",
                      "description": "Result of one verification.",
                      "enum": [
                        "connected",
                        "disconnected"
                      ],
                      "x-enum-varnames": [
                        "ModelProviderVerificationStatusConnected",
                        "ModelProviderVerificationStatusDisconnected"
                      ]
                    },
                    "verifiedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time of the verification.",
                      "x-order": 2
                    },
                    "failure": {
                      "description": "Why the verification failed. Present exactly when `status` is `disconnected`.",
                      "x-order": 3,
                      "type": "string",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "credentialState": {
                      "x-order": 4,
                      "type": "string",
                      "description": "What is known about the credential's lifetime. `unknown` means the connection has not been verified yet or the provider gave no way to tell, and must never be shown or treated as valid.",
                      "enum": [
                        "valid",
                        "expiring",
                        "expired",
                        "revoked",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderCredentialStates",
                      "x-enum-varnames": [
                        "ModelProviderCredentialStateValid",
                        "ModelProviderCredentialStateExpiring",
                        "ModelProviderCredentialStateExpired",
                        "ModelProviderCredentialStateRevoked",
                        "ModelProviderCredentialStateUnknown"
                      ]
                    },
                    "credentialExpiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                      "x-order": 5
                    },
                    "quota": {
                      "description": "Capacity left. Omitted means the same as a `state` of `unknown`.",
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "state",
                        "source"
                      ],
                      "properties": {
                        "state": {
                          "x-order": 1,
                          "type": "string",
                          "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                          "enum": [
                            "ok",
                            "low",
                            "exhausted",
                            "unknown"
                          ],
                          "x-ts-const": "ModelProviderQuotaStates",
                          "x-enum-varnames": [
                            "ModelProviderQuotaStateOk",
                            "ModelProviderQuotaStateLow",
                            "ModelProviderQuotaStateExhausted",
                            "ModelProviderQuotaStateUnknown"
                          ]
                        },
                        "source": {
                          "x-order": 2,
                          "type": "string",
                          "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                          "enum": [
                            "provider_headers",
                            "provider_error",
                            "not_exposed"
                          ],
                          "x-enum-varnames": [
                            "ModelProviderQuotaSourceProviderHeaders",
                            "ModelProviderQuotaSourceProviderError",
                            "ModelProviderQuotaSourceNotExposed"
                          ]
                        },
                        "requestsRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests left in the current window.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "requestsLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Requests allowed in one window.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "tokensRemaining": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens left in the current window.",
                          "minimum": 0,
                          "x-order": 5
                        },
                        "tokensLimit": {
                          "type": "integer",
                          "format": "int64",
                          "description": "Tokens allowed in one window.",
                          "minimum": 0,
                          "x-order": 6
                        },
                        "resetAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the capacity is next restored.",
                          "x-order": 7
                        }
                      }
                    },
                    "warnings": {
                      "type": "array",
                      "description": "What stops the connection from working, now or soon. Empty when nothing is known.",
                      "maxItems": 20,
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                        "required": [
                          "code"
                        ],
                        "properties": {
                          "code": {
                            "x-order": 1,
                            "type": "string",
                            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                            "enum": [
                              "quota_nearing_limit",
                              "credential_expiring"
                            ],
                            "x-ts-const": "ModelProviderWarningCodes",
                            "x-enum-varnames": [
                              "ModelProviderWarningCodeQuotaNearingLimit",
                              "ModelProviderWarningCodeCredentialExpiring"
                            ]
                          }
                        }
                      },
                      "x-order": 7
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
            "description": "The organization reached the server's own rate or concurrency limit for these operations. The provider was not called. A provider's throttling is never a `429`: it is the failure `rate_limited`.",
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
        }
      }
    },
    "/api/orgs/{orgId}/environments/model-provider/connections/{connectionId}/models": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "listModelProviderConnectionModels",
        "summary": "List the models a connection offers",
        "description": "Asks the provider which models the credential may use. The list is advisory: a model that is not in it can still be saved as a default or named in a generate call.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
            "name": "connectionId",
            "in": "path",
            "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
            "required": true,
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
        ],
        "responses": {
          "200": {
            "description": "The models the provider listed.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The models a provider listed for one connection. Advisory, never a limit on what may be called.",
                  "required": [
                    "models"
                  ],
                  "properties": {
                    "models": {
                      "type": "array",
                      "description": "The models, in the provider's order.",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One model the provider listed.",
                        "required": [
                          "id"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The provider's name for the model, as sent in `model` and `defaultModel`.",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-id-format": "external",
                            "x-go-name": "ID",
                            "x-order": 1
                          },
                          "displayName": {
                            "type": "string",
                            "description": "Name to show a person. Omitted when the provider gives none.",
                            "maxLength": 255,
                            "x-order": 2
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
            "description": "The organization reached the server's own rate or concurrency limit for these operations. The provider was not called. A provider's throttling is never a `429`: it is the failure `rate_limited`.",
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
          "502": {
            "description": "The provider refused the call, failed or could not be reached. The body says which in `failure`.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the provider asked to wait. Sent only when `failure` is `rate_limited` and the provider gave a time. Never sent with `quota_exceeded`.",
                "required": false,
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
                  "additionalProperties": false,
                  "description": "A MeshKit error body that also says why the provider call failed. It never repeats the provider's own answer, which for a custom endpoint is text from a host the server does not know.",
                  "required": [
                    "error",
                    "failure"
                  ],
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The sentence the caller is shown.",
                      "minLength": 1,
                      "maxLength": 1000,
                      "x-order": 1
                    },
                    "failure": {
                      "x-order": 2,
                      "type": "string",
                      "description": "Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "code": {
                      "type": "string",
                      "description": "MeshKit error code. It is not a stable part of this contract; use `failure`.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 3
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ],
                      "x-enum-varnames": [
                        "ModelProviderCallErrorSeverityEmergency",
                        "ModelProviderCallErrorSeverityAlert",
                        "ModelProviderCallErrorSeverityCritical",
                        "ModelProviderCallErrorSeverityFatal"
                      ],
                      "x-order": 4
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      },
                      "x-order": 5
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      },
                      "x-order": 6
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/orgs/{orgId}/environments/model-provider/generate": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "ModelProviders"
        ],
        "operationId": "generateModelProviderCompletion",
        "summary": "Generate text with a model-provider connection",
        "description": "Sends the messages to the provider of the named connection and returns the generated text in one response; nothing is streamed. It spends the organization's own provider capacity, and it is not idempotent: sending the request again spends again.\nThe server may retry a transient failure a bounded number of times on the same connection. It never falls back to another connection, provider or model: when the call fails, the caller gets the failure.\nA `connectionId` that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID",
            "required": true,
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
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "What to generate, and with which connection.",
                "required": [
                  "connectionId",
                  "messages"
                ],
                "properties": {
                  "connectionId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "ConnectionID",
                    "x-order": 1
                  },
                  "model": {
                    "type": "string",
                    "description": "Model to use instead of the connection's `defaultModel`. Free-form.",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "\\S",
                    "x-order": 2
                  },
                  "messages": {
                    "type": "array",
                    "description": "The conversation, oldest message first.",
                    "minItems": 1,
                    "maxItems": 1000,
                    "items": {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "One message of the conversation. Only a `user` message may have image parts.",
                      "required": [
                        "role",
                        "content"
                      ],
                      "properties": {
                        "role": {
                          "x-order": 1,
                          "type": "string",
                          "description": "Who a message is from. `system` holds instructions to the model.",
                          "enum": [
                            "system",
                            "user",
                            "assistant"
                          ],
                          "x-enum-varnames": [
                            "ModelProviderMessageRoleSystem",
                            "ModelProviderMessageRoleUser",
                            "ModelProviderMessageRoleAssistant"
                          ]
                        },
                        "content": {
                          "type": "array",
                          "description": "The parts of the message, in order.",
                          "minItems": 1,
                          "maxItems": 100,
                          "items": {
                            "type": "object",
                            "additionalProperties": false,
                            "description": "One part of a message. A `text` part carries `text` only; an `image` part carries `mediaType` and `data` only. The server refuses any other combination with `400`; the schema does not enforce it.",
                            "required": [
                              "type"
                            ],
                            "properties": {
                              "type": {
                                "type": "string",
                                "description": "What the part is.",
                                "enum": [
                                  "text",
                                  "image"
                                ],
                                "x-enum-varnames": [
                                  "ModelProviderMessagePartTypeText",
                                  "ModelProviderMessagePartTypeImage"
                                ],
                                "x-order": 1
                              },
                              "text": {
                                "type": "string",
                                "description": "The text of a `text` part.",
                                "minLength": 1,
                                "maxLength": 1000000,
                                "x-order": 2
                              },
                              "mediaType": {
                                "type": "string",
                                "description": "Media type of the image.",
                                "enum": [
                                  "image/png",
                                  "image/jpeg",
                                  "image/webp",
                                  "image/gif"
                                ],
                                "x-enum-varnames": [
                                  "ModelProviderImageMediaTypePng",
                                  "ModelProviderImageMediaTypeJpeg",
                                  "ModelProviderImageMediaTypeWebp",
                                  "ModelProviderImageMediaTypeGif"
                                ],
                                "x-order": 3
                              },
                              "data": {
                                "type": "string",
                                "format": "byte",
                                "description": "The image itself, base64 encoded. An image is never given by URL, so that neither the server nor the provider fetches an address the caller chose.",
                                "minLength": 1,
                                "maxLength": 10485760,
                                "x-order": 4
                              }
                            }
                          },
                          "x-order": 2
                        }
                      }
                    },
                    "x-order": 3
                  },
                  "maxTokens": {
                    "type": "integer",
                    "description": "Most tokens to generate. A value above the server's ceiling is refused with `400`. When omitted, the server applies its ceiling.",
                    "minimum": 1,
                    "x-order": 4
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The generated text.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The generated text.",
                  "required": [
                    "connectionId",
                    "model",
                    "text",
                    "finishReason",
                    "warnings"
                  ],
                  "properties": {
                    "connectionId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ConnectionID",
                      "x-order": 1
                    },
                    "model": {
                      "type": "string",
                      "description": "Model that was requested from the provider, either `model` or the connection's `defaultModel`.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 2
                    },
                    "text": {
                      "type": "string",
                      "description": "The generated text. It may be empty.",
                      "maxLength": 10485760,
                      "x-order": 3
                    },
                    "finishReason": {
                      "x-order": 4,
                      "type": "string",
                      "description": "Why the model stopped. `stop` means it finished, `length` that it reached the token limit and the text is cut short, and `unknown` that the provider gave no reason the contract names. An answer stopped by the provider's content policy is the failure `content_filtered`.",
                      "enum": [
                        "stop",
                        "length",
                        "unknown"
                      ],
                      "x-enum-varnames": [
                        "ModelProviderFinishReasonStop",
                        "ModelProviderFinishReasonLength",
                        "ModelProviderFinishReasonUnknown"
                      ]
                    },
                    "warnings": {
                      "type": "array",
                      "description": "What stops the connection from working, now or soon. Empty when nothing is known.",
                      "maxItems": 20,
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                        "required": [
                          "code"
                        ],
                        "properties": {
                          "code": {
                            "x-order": 1,
                            "type": "string",
                            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                            "enum": [
                              "quota_nearing_limit",
                              "credential_expiring"
                            ],
                            "x-ts-const": "ModelProviderWarningCodes",
                            "x-enum-varnames": [
                              "ModelProviderWarningCodeQuotaNearingLimit",
                              "ModelProviderWarningCodeCredentialExpiring"
                            ]
                          }
                        }
                      },
                      "x-order": 5
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body or request param",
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
          "413": {
            "description": "The request body is larger than the server accepts. The provider was not called.",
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
            "description": "The organization reached the server's own rate or concurrency limit for these operations. The provider was not called. A provider's throttling is never a `429`: it is the failure `rate_limited`.",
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
          "502": {
            "description": "The provider refused the call, failed or could not be reached. The body says which in `failure`.",
            "headers": {
              "Retry-After": {
                "description": "Number of seconds the provider asked to wait. Sent only when `failure` is `rate_limited` and the provider gave a time. Never sent with `quota_exceeded`.",
                "required": false,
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
                  "additionalProperties": false,
                  "description": "A MeshKit error body that also says why the provider call failed. It never repeats the provider's own answer, which for a custom endpoint is text from a host the server does not know.",
                  "required": [
                    "error",
                    "failure"
                  ],
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The sentence the caller is shown.",
                      "minLength": 1,
                      "maxLength": 1000,
                      "x-order": 1
                    },
                    "failure": {
                      "x-order": 2,
                      "type": "string",
                      "description": "Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.",
                      "enum": [
                        "auth_invalid",
                        "credential_expired",
                        "credential_revoked",
                        "permission_denied",
                        "rate_limited",
                        "quota_exceeded",
                        "model_not_found",
                        "invalid_request",
                        "content_filtered",
                        "context_length_exceeded",
                        "provider_unavailable",
                        "timeout",
                        "network_error",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderFailures",
                      "x-enum-varnames": [
                        "ModelProviderFailureAuthInvalid",
                        "ModelProviderFailureCredentialExpired",
                        "ModelProviderFailureCredentialRevoked",
                        "ModelProviderFailurePermissionDenied",
                        "ModelProviderFailureRateLimited",
                        "ModelProviderFailureQuotaExceeded",
                        "ModelProviderFailureModelNotFound",
                        "ModelProviderFailureInvalidRequest",
                        "ModelProviderFailureContentFiltered",
                        "ModelProviderFailureContextLengthExceeded",
                        "ModelProviderFailureProviderUnavailable",
                        "ModelProviderFailureTimeout",
                        "ModelProviderFailureNetworkError",
                        "ModelProviderFailureUnknown"
                      ],
                      "x-enumDescriptions": {
                        "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                        "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                        "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                        "permission_denied": "The credential is valid but may not do this, such as use this model.",
                        "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                        "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                        "model_not_found": "The provider has no such model for this credential.",
                        "invalid_request": "The provider refused the request as malformed or unsupported.",
                        "content_filtered": "The provider's content policy stopped the request or the answer.",
                        "context_length_exceeded": "The messages are longer than the model accepts.",
                        "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                        "timeout": "The provider did not answer in time. Retryable.",
                        "network_error": "The provider could not be reached. Retryable.",
                        "unknown": "A failure that fits no other value."
                      }
                    },
                    "code": {
                      "type": "string",
                      "description": "MeshKit error code. It is not a stable part of this contract; use `failure`.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 3
                    },
                    "severity": {
                      "type": "string",
                      "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                      "enum": [
                        "emergency",
                        "alert",
                        "critical",
                        "fatal"
                      ],
                      "x-enum-varnames": [
                        "ModelProviderCallErrorSeverityEmergency",
                        "ModelProviderCallErrorSeverityAlert",
                        "ModelProviderCallErrorSeverityCritical",
                        "ModelProviderCallErrorSeverityFatal"
                      ],
                      "x-order": 4
                    },
                    "probableCause": {
                      "type": "array",
                      "description": "MeshKit's probable causes of the error.",
                      "items": {
                        "type": "string"
                      },
                      "x-order": 5
                    },
                    "suggestedRemediation": {
                      "type": "array",
                      "description": "MeshKit's suggested remediations for the error.",
                      "items": {
                        "type": "string"
                      },
                      "x-order": 6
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
  "components": {
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "responses": {
      "MeshkitError400": {
        "description": "Invalid request body or request param",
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
      "MeshkitError404": {
        "description": "Result not found",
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
      "MeshkitError500": {
        "description": "Internal server error",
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
      "EnvironmentChanged409": {
        "description": "The organization's model-provider environment is not the one named in `environmentId`. Nothing was deleted.",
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
      "NameConflict409": {
        "description": "A live connection of the organization already has this name, compared without case and without surrounding whitespace. Nothing was stored.",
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
      "MeshkitError413": {
        "description": "The request body is larger than the server accepts. The provider was not called.",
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
      "RateLimited429": {
        "description": "The organization reached the server's own rate or concurrency limit for these operations. The provider was not called. A provider's throttling is never a `429`: it is the failure `rate_limited`.",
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
      "ModelProviderFailure502": {
        "description": "The provider refused the call, failed or could not be reached. The body says which in `failure`.",
        "headers": {
          "Retry-After": {
            "description": "Number of seconds the provider asked to wait. Sent only when `failure` is `rate_limited` and the provider gave a time. Never sent with `quota_exceeded`.",
            "required": false,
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
              "additionalProperties": false,
              "description": "A MeshKit error body that also says why the provider call failed. It never repeats the provider's own answer, which for a custom endpoint is text from a host the server does not know.",
              "required": [
                "error",
                "failure"
              ],
              "properties": {
                "error": {
                  "type": "string",
                  "description": "The sentence the caller is shown.",
                  "minLength": 1,
                  "maxLength": 1000,
                  "x-order": 1
                },
                "failure": {
                  "x-order": 2,
                  "type": "string",
                  "description": "Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.",
                  "enum": [
                    "auth_invalid",
                    "credential_expired",
                    "credential_revoked",
                    "permission_denied",
                    "rate_limited",
                    "quota_exceeded",
                    "model_not_found",
                    "invalid_request",
                    "content_filtered",
                    "context_length_exceeded",
                    "provider_unavailable",
                    "timeout",
                    "network_error",
                    "unknown"
                  ],
                  "x-ts-const": "ModelProviderFailures",
                  "x-enum-varnames": [
                    "ModelProviderFailureAuthInvalid",
                    "ModelProviderFailureCredentialExpired",
                    "ModelProviderFailureCredentialRevoked",
                    "ModelProviderFailurePermissionDenied",
                    "ModelProviderFailureRateLimited",
                    "ModelProviderFailureQuotaExceeded",
                    "ModelProviderFailureModelNotFound",
                    "ModelProviderFailureInvalidRequest",
                    "ModelProviderFailureContentFiltered",
                    "ModelProviderFailureContextLengthExceeded",
                    "ModelProviderFailureProviderUnavailable",
                    "ModelProviderFailureTimeout",
                    "ModelProviderFailureNetworkError",
                    "ModelProviderFailureUnknown"
                  ],
                  "x-enumDescriptions": {
                    "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                    "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                    "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                    "permission_denied": "The credential is valid but may not do this, such as use this model.",
                    "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                    "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                    "model_not_found": "The provider has no such model for this credential.",
                    "invalid_request": "The provider refused the request as malformed or unsupported.",
                    "content_filtered": "The provider's content policy stopped the request or the answer.",
                    "context_length_exceeded": "The messages are longer than the model accepts.",
                    "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                    "timeout": "The provider did not answer in time. Retryable.",
                    "network_error": "The provider could not be reached. Retryable.",
                    "unknown": "A failure that fits no other value."
                  }
                },
                "code": {
                  "type": "string",
                  "description": "MeshKit error code. It is not a stable part of this contract; use `failure`.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-order": 3
                },
                "severity": {
                  "type": "string",
                  "description": "MeshKit severity name. Omitted when MeshKit reports none.",
                  "enum": [
                    "emergency",
                    "alert",
                    "critical",
                    "fatal"
                  ],
                  "x-enum-varnames": [
                    "ModelProviderCallErrorSeverityEmergency",
                    "ModelProviderCallErrorSeverityAlert",
                    "ModelProviderCallErrorSeverityCritical",
                    "ModelProviderCallErrorSeverityFatal"
                  ],
                  "x-order": 4
                },
                "probableCause": {
                  "type": "array",
                  "description": "MeshKit's probable causes of the error.",
                  "items": {
                    "type": "string"
                  },
                  "x-order": 5
                },
                "suggestedRemediation": {
                  "type": "array",
                  "description": "MeshKit's suggested remediations for the error.",
                  "items": {
                    "type": "string"
                  },
                  "x-order": 6
                }
              }
            }
          }
        }
      }
    },
    "parameters": {
      "orgId": {
        "name": "orgId",
        "in": "path",
        "description": "Organization ID",
        "required": true,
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
      "environmentId": {
        "name": "environmentId",
        "in": "query",
        "description": "ID of the model-provider environment to delete. When the organization's live environment is another one, the answer is `409` and nothing is deleted. When there is no live environment, the answer is `204`.",
        "required": false,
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
      "connectionId": {
        "name": "connectionId",
        "in": "path",
        "description": "ID of the model-provider connection. An ID that is not a live connection of this organization answers `404`, whether or not it exists elsewhere.",
        "required": true,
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
    "requestBodies": {
      "modelProviderConnectionPayload": {
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "additionalProperties": false,
              "description": "The client-settable fields of a new connection.",
              "required": [
                "name",
                "kind",
                "defaultModel",
                "secret"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Name of the connection. Surrounding whitespace is removed. It must be unique among the organization's live connections, compared without case.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "\\S",
                  "x-order": 1
                },
                "kind": {
                  "x-order": 2,
                  "type": "string",
                  "description": "Which model provider a connection calls. `xai` is the one kind for xAI, Grok and Cursor used through the same account; there is no `grok` or `cursor` kind. `openai-compatible` is any public https endpoint that speaks the OpenAI API, and is the only kind with a `baseUrl`. `x-enumTitles` holds the name to show a person, and `x-auth-methods` the credentials each kind supports.",
                  "enum": [
                    "openai",
                    "anthropic",
                    "gemini",
                    "xai",
                    "meta",
                    "openai-compatible"
                  ],
                  "x-ts-const": "ModelProviderKinds",
                  "x-enum-varnames": [
                    "ModelProviderKindOpenai",
                    "ModelProviderKindAnthropic",
                    "ModelProviderKindGemini",
                    "ModelProviderKindXai",
                    "ModelProviderKindMeta",
                    "ModelProviderKindOpenaiCompatible"
                  ],
                  "x-enumTitles": {
                    "openai": "OpenAI",
                    "anthropic": "Anthropic",
                    "gemini": "Google Gemini",
                    "xai": "xAI (Grok, Cursor)",
                    "meta": "Meta",
                    "openai-compatible": "OpenAI-compatible endpoint"
                  },
                  "x-auth-methods": {
                    "openai": [
                      "api_key"
                    ],
                    "anthropic": [
                      "api_key"
                    ],
                    "gemini": [
                      "api_key",
                      "oauth"
                    ],
                    "xai": [
                      "api_key",
                      "oauth"
                    ],
                    "meta": [
                      "api_key"
                    ],
                    "openai-compatible": [
                      "api_key"
                    ]
                  }
                },
                "defaultModel": {
                  "type": "string",
                  "description": "Model used when a generate call names none. Free-form: it is not checked against the provider's list.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "\\S",
                  "x-order": 3
                },
                "baseUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Base URL of the endpoint, `https` only and publicly reachable, with no user name, query or fragment. Required when `kind` is `openai-compatible` and refused with `400` for every other kind; the server enforces this, the schema does not.",
                  "maxLength": 2048,
                  "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                  "x-go-name": "BaseURL",
                  "x-order": 4
                },
                "secret": {
                  "type": "string",
                  "description": "The API key. Write-only: no response carries it, masked or not. The placeholder `***` is refused.",
                  "minLength": 1,
                  "maxLength": 4096,
                  "not": {
                    "enum": [
                      "***"
                    ]
                  },
                  "x-order": 5
                }
              }
            }
          }
        }
      },
      "modelProviderConnectionUpdatePayload": {
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "additionalProperties": false,
              "description": "The client-settable fields of an existing connection. It replaces them all, except that an omitted `secret` keeps the stored one. `kind` is absent because it cannot be changed.",
              "required": [
                "name",
                "defaultModel"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Name of the connection, under the same uniqueness rule as on create.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "\\S",
                  "x-order": 1
                },
                "defaultModel": {
                  "type": "string",
                  "description": "Model used when a generate call names none.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "\\S",
                  "x-order": 2
                },
                "baseUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Base URL of the endpoint, under the same rules as on create. It is required for an `openai-compatible` connection even when it stays the same. A value that differs from the stored one requires `secret` in the same request; without it the server answers `400`.",
                  "maxLength": 2048,
                  "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                  "x-go-name": "BaseURL",
                  "x-order": 3
                },
                "secret": {
                  "type": "string",
                  "description": "A new API key. Omit it to keep the stored one, unless `baseUrl` changes. The placeholder `***` is refused.",
                  "minLength": 1,
                  "maxLength": 4096,
                  "not": {
                    "enum": [
                      "***"
                    ]
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "modelProviderGeneratePayload": {
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "additionalProperties": false,
              "description": "What to generate, and with which connection.",
              "required": [
                "connectionId",
                "messages"
              ],
              "properties": {
                "connectionId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ConnectionID",
                  "x-order": 1
                },
                "model": {
                  "type": "string",
                  "description": "Model to use instead of the connection's `defaultModel`. Free-form.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "\\S",
                  "x-order": 2
                },
                "messages": {
                  "type": "array",
                  "description": "The conversation, oldest message first.",
                  "minItems": 1,
                  "maxItems": 1000,
                  "items": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One message of the conversation. Only a `user` message may have image parts.",
                    "required": [
                      "role",
                      "content"
                    ],
                    "properties": {
                      "role": {
                        "x-order": 1,
                        "type": "string",
                        "description": "Who a message is from. `system` holds instructions to the model.",
                        "enum": [
                          "system",
                          "user",
                          "assistant"
                        ],
                        "x-enum-varnames": [
                          "ModelProviderMessageRoleSystem",
                          "ModelProviderMessageRoleUser",
                          "ModelProviderMessageRoleAssistant"
                        ]
                      },
                      "content": {
                        "type": "array",
                        "description": "The parts of the message, in order.",
                        "minItems": 1,
                        "maxItems": 100,
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "One part of a message. A `text` part carries `text` only; an `image` part carries `mediaType` and `data` only. The server refuses any other combination with `400`; the schema does not enforce it.",
                          "required": [
                            "type"
                          ],
                          "properties": {
                            "type": {
                              "type": "string",
                              "description": "What the part is.",
                              "enum": [
                                "text",
                                "image"
                              ],
                              "x-enum-varnames": [
                                "ModelProviderMessagePartTypeText",
                                "ModelProviderMessagePartTypeImage"
                              ],
                              "x-order": 1
                            },
                            "text": {
                              "type": "string",
                              "description": "The text of a `text` part.",
                              "minLength": 1,
                              "maxLength": 1000000,
                              "x-order": 2
                            },
                            "mediaType": {
                              "type": "string",
                              "description": "Media type of the image.",
                              "enum": [
                                "image/png",
                                "image/jpeg",
                                "image/webp",
                                "image/gif"
                              ],
                              "x-enum-varnames": [
                                "ModelProviderImageMediaTypePng",
                                "ModelProviderImageMediaTypeJpeg",
                                "ModelProviderImageMediaTypeWebp",
                                "ModelProviderImageMediaTypeGif"
                              ],
                              "x-order": 3
                            },
                            "data": {
                              "type": "string",
                              "format": "byte",
                              "description": "The image itself, base64 encoded. An image is never given by URL, so that neither the server nor the provider fetches an address the caller chose.",
                              "minLength": 1,
                              "maxLength": 10485760,
                              "x-order": 4
                            }
                          }
                        },
                        "x-order": 2
                      }
                    }
                  },
                  "x-order": 3
                },
                "maxTokens": {
                  "type": "integer",
                  "description": "Most tokens to generate. A value above the server's ceiling is refused with `400`. When omitted, the server applies its ceiling.",
                  "minimum": 1,
                  "x-order": 4
                }
              }
            }
          }
        }
      }
    },
    "schemas": {
      "ModelProviderConnection": {
        "title": "Model Provider Connection Schema",
        "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "environmentId",
          "name",
          "kind",
          "defaultModel",
          "authMethod",
          "status",
          "credentialState",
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
            "x-order": 2
          },
          "environmentId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "EnvironmentID",
            "x-order": 3
          },
          "name": {
            "type": "string",
            "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 4
          },
          "kind": {
            "description": "Which model provider the connection calls. Fixed when the connection is created.",
            "x-order": 5,
            "type": "string",
            "enum": [
              "openai",
              "anthropic",
              "gemini",
              "xai",
              "meta",
              "openai-compatible"
            ],
            "x-ts-const": "ModelProviderKinds",
            "x-enum-varnames": [
              "ModelProviderKindOpenai",
              "ModelProviderKindAnthropic",
              "ModelProviderKindGemini",
              "ModelProviderKindXai",
              "ModelProviderKindMeta",
              "ModelProviderKindOpenaiCompatible"
            ],
            "x-enumTitles": {
              "openai": "OpenAI",
              "anthropic": "Anthropic",
              "gemini": "Google Gemini",
              "xai": "xAI (Grok, Cursor)",
              "meta": "Meta",
              "openai-compatible": "OpenAI-compatible endpoint"
            },
            "x-auth-methods": {
              "openai": [
                "api_key"
              ],
              "anthropic": [
                "api_key"
              ],
              "gemini": [
                "api_key",
                "oauth"
              ],
              "xai": [
                "api_key",
                "oauth"
              ],
              "meta": [
                "api_key"
              ],
              "openai-compatible": [
                "api_key"
              ]
            }
          },
          "defaultModel": {
            "type": "string",
            "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 6
          },
          "baseUrl": {
            "type": "string",
            "format": "uri",
            "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
            "maxLength": 2048,
            "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
            "x-go-name": "BaseURL",
            "x-order": 7
          },
          "authMethod": {
            "description": "Which kind of credential the connection holds.",
            "x-order": 8,
            "type": "string",
            "enum": [
              "api_key",
              "oauth"
            ],
            "x-ts-const": "ModelProviderAuthMethods",
            "x-enum-varnames": [
              "ModelProviderAuthMethodAPIKey",
              "ModelProviderAuthMethodOauth"
            ]
          },
          "status": {
            "description": "Result of the last verification.",
            "x-order": 9,
            "type": "string",
            "enum": [
              "registered",
              "connected",
              "disconnected"
            ],
            "x-ts-const": "ModelProviderConnectionStatuses",
            "x-enum-varnames": [
              "ModelProviderConnectionStatusRegistered",
              "ModelProviderConnectionStatusConnected",
              "ModelProviderConnectionStatusDisconnected"
            ]
          },
          "verifiedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
            "x-order": 10
          },
          "lastFailure": {
            "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
            "x-order": 11,
            "type": "string",
            "enum": [
              "auth_invalid",
              "credential_expired",
              "credential_revoked",
              "permission_denied",
              "rate_limited",
              "quota_exceeded",
              "model_not_found",
              "invalid_request",
              "content_filtered",
              "context_length_exceeded",
              "provider_unavailable",
              "timeout",
              "network_error",
              "unknown"
            ],
            "x-ts-const": "ModelProviderFailures",
            "x-enum-varnames": [
              "ModelProviderFailureAuthInvalid",
              "ModelProviderFailureCredentialExpired",
              "ModelProviderFailureCredentialRevoked",
              "ModelProviderFailurePermissionDenied",
              "ModelProviderFailureRateLimited",
              "ModelProviderFailureQuotaExceeded",
              "ModelProviderFailureModelNotFound",
              "ModelProviderFailureInvalidRequest",
              "ModelProviderFailureContentFiltered",
              "ModelProviderFailureContextLengthExceeded",
              "ModelProviderFailureProviderUnavailable",
              "ModelProviderFailureTimeout",
              "ModelProviderFailureNetworkError",
              "ModelProviderFailureUnknown"
            ],
            "x-enumDescriptions": {
              "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
              "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
              "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
              "permission_denied": "The credential is valid but may not do this, such as use this model.",
              "rate_limited": "Too many requests or tokens in a short window. Retryable.",
              "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
              "model_not_found": "The provider has no such model for this credential.",
              "invalid_request": "The provider refused the request as malformed or unsupported.",
              "content_filtered": "The provider's content policy stopped the request or the answer.",
              "context_length_exceeded": "The messages are longer than the model accepts.",
              "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
              "timeout": "The provider did not answer in time. Retryable.",
              "network_error": "The provider could not be reached. Retryable.",
              "unknown": "A failure that fits no other value."
            }
          },
          "credentialState": {
            "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
            "x-order": 12,
            "type": "string",
            "enum": [
              "valid",
              "expiring",
              "expired",
              "revoked",
              "unknown"
            ],
            "x-ts-const": "ModelProviderCredentialStates",
            "x-enum-varnames": [
              "ModelProviderCredentialStateValid",
              "ModelProviderCredentialStateExpiring",
              "ModelProviderCredentialStateExpired",
              "ModelProviderCredentialStateRevoked",
              "ModelProviderCredentialStateUnknown"
            ]
          },
          "credentialExpiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
            "x-order": 13
          },
          "quota": {
            "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
            "x-order": 14,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "state",
              "source"
            ],
            "properties": {
              "state": {
                "x-order": 1,
                "type": "string",
                "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                "enum": [
                  "ok",
                  "low",
                  "exhausted",
                  "unknown"
                ],
                "x-ts-const": "ModelProviderQuotaStates",
                "x-enum-varnames": [
                  "ModelProviderQuotaStateOk",
                  "ModelProviderQuotaStateLow",
                  "ModelProviderQuotaStateExhausted",
                  "ModelProviderQuotaStateUnknown"
                ]
              },
              "source": {
                "x-order": 2,
                "type": "string",
                "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                "enum": [
                  "provider_headers",
                  "provider_error",
                  "not_exposed"
                ],
                "x-enum-varnames": [
                  "ModelProviderQuotaSourceProviderHeaders",
                  "ModelProviderQuotaSourceProviderError",
                  "ModelProviderQuotaSourceNotExposed"
                ]
              },
              "requestsRemaining": {
                "type": "integer",
                "format": "int64",
                "description": "Requests left in the current window.",
                "minimum": 0,
                "x-order": 3
              },
              "requestsLimit": {
                "type": "integer",
                "format": "int64",
                "description": "Requests allowed in one window.",
                "minimum": 0,
                "x-order": 4
              },
              "tokensRemaining": {
                "type": "integer",
                "format": "int64",
                "description": "Tokens left in the current window.",
                "minimum": 0,
                "x-order": 5
              },
              "tokensLimit": {
                "type": "integer",
                "format": "int64",
                "description": "Tokens allowed in one window.",
                "minimum": 0,
                "x-order": 6
              },
              "resetAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the capacity is next restored.",
                "x-order": 7
              }
            }
          },
          "warnings": {
            "type": "array",
            "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
            "maxItems": 20,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
              "required": [
                "code"
              ],
              "properties": {
                "code": {
                  "x-order": 1,
                  "type": "string",
                  "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                  "enum": [
                    "quota_nearing_limit",
                    "credential_expiring"
                  ],
                  "x-ts-const": "ModelProviderWarningCodes",
                  "x-enum-varnames": [
                    "ModelProviderWarningCodeQuotaNearingLimit",
                    "ModelProviderWarningCodeCredentialExpiring"
                  ]
                }
              }
            },
            "x-order": 15
          },
          "createdByUserId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "CreatedByUserID",
            "x-order": 16
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was created.",
            "x-order": 17
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was last updated.",
            "x-order": 18
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "deletedAt,omitempty"
            },
            "x-order": 19
          }
        }
      },
      "ModelProviderKind": {
        "type": "string",
        "description": "Which model provider a connection calls. `xai` is the one kind for xAI, Grok and Cursor used through the same account; there is no `grok` or `cursor` kind. `openai-compatible` is any public https endpoint that speaks the OpenAI API, and is the only kind with a `baseUrl`. `x-enumTitles` holds the name to show a person, and `x-auth-methods` the credentials each kind supports.",
        "enum": [
          "openai",
          "anthropic",
          "gemini",
          "xai",
          "meta",
          "openai-compatible"
        ],
        "x-ts-const": "ModelProviderKinds",
        "x-enum-varnames": [
          "ModelProviderKindOpenai",
          "ModelProviderKindAnthropic",
          "ModelProviderKindGemini",
          "ModelProviderKindXai",
          "ModelProviderKindMeta",
          "ModelProviderKindOpenaiCompatible"
        ],
        "x-enumTitles": {
          "openai": "OpenAI",
          "anthropic": "Anthropic",
          "gemini": "Google Gemini",
          "xai": "xAI (Grok, Cursor)",
          "meta": "Meta",
          "openai-compatible": "OpenAI-compatible endpoint"
        },
        "x-auth-methods": {
          "openai": [
            "api_key"
          ],
          "anthropic": [
            "api_key"
          ],
          "gemini": [
            "api_key",
            "oauth"
          ],
          "xai": [
            "api_key",
            "oauth"
          ],
          "meta": [
            "api_key"
          ],
          "openai-compatible": [
            "api_key"
          ]
        }
      },
      "ModelProviderAuthMethod": {
        "type": "string",
        "description": "Kind of credential a connection holds. `api_key` is a key the provider issued, whether it draws on a subscription or is paid by use. `oauth` is a sign-in to the provider account; it is reserved, and no operation creates such a connection yet.",
        "enum": [
          "api_key",
          "oauth"
        ],
        "x-ts-const": "ModelProviderAuthMethods",
        "x-enum-varnames": [
          "ModelProviderAuthMethodAPIKey",
          "ModelProviderAuthMethodOauth"
        ]
      },
      "ModelProviderConnectionStatus": {
        "type": "string",
        "description": "`registered` means never verified since the credential or base URL was last set. `connected` means the last verification succeeded, and `disconnected` that it did not. It describes that one verification; it does not stop generate calls.",
        "enum": [
          "registered",
          "connected",
          "disconnected"
        ],
        "x-ts-const": "ModelProviderConnectionStatuses",
        "x-enum-varnames": [
          "ModelProviderConnectionStatusRegistered",
          "ModelProviderConnectionStatusConnected",
          "ModelProviderConnectionStatusDisconnected"
        ]
      },
      "ModelProviderVerificationStatus": {
        "type": "string",
        "description": "Result of one verification.",
        "enum": [
          "connected",
          "disconnected"
        ],
        "x-enum-varnames": [
          "ModelProviderVerificationStatusConnected",
          "ModelProviderVerificationStatusDisconnected"
        ]
      },
      "ModelProviderFailure": {
        "type": "string",
        "description": "Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.",
        "enum": [
          "auth_invalid",
          "credential_expired",
          "credential_revoked",
          "permission_denied",
          "rate_limited",
          "quota_exceeded",
          "model_not_found",
          "invalid_request",
          "content_filtered",
          "context_length_exceeded",
          "provider_unavailable",
          "timeout",
          "network_error",
          "unknown"
        ],
        "x-ts-const": "ModelProviderFailures",
        "x-enum-varnames": [
          "ModelProviderFailureAuthInvalid",
          "ModelProviderFailureCredentialExpired",
          "ModelProviderFailureCredentialRevoked",
          "ModelProviderFailurePermissionDenied",
          "ModelProviderFailureRateLimited",
          "ModelProviderFailureQuotaExceeded",
          "ModelProviderFailureModelNotFound",
          "ModelProviderFailureInvalidRequest",
          "ModelProviderFailureContentFiltered",
          "ModelProviderFailureContextLengthExceeded",
          "ModelProviderFailureProviderUnavailable",
          "ModelProviderFailureTimeout",
          "ModelProviderFailureNetworkError",
          "ModelProviderFailureUnknown"
        ],
        "x-enumDescriptions": {
          "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
          "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
          "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
          "permission_denied": "The credential is valid but may not do this, such as use this model.",
          "rate_limited": "Too many requests or tokens in a short window. Retryable.",
          "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
          "model_not_found": "The provider has no such model for this credential.",
          "invalid_request": "The provider refused the request as malformed or unsupported.",
          "content_filtered": "The provider's content policy stopped the request or the answer.",
          "context_length_exceeded": "The messages are longer than the model accepts.",
          "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
          "timeout": "The provider did not answer in time. Retryable.",
          "network_error": "The provider could not be reached. Retryable.",
          "unknown": "A failure that fits no other value."
        }
      },
      "ModelProviderCredentialState": {
        "type": "string",
        "description": "What is known about the credential's lifetime. `unknown` means the connection has not been verified yet or the provider gave no way to tell, and must never be shown or treated as valid.",
        "enum": [
          "valid",
          "expiring",
          "expired",
          "revoked",
          "unknown"
        ],
        "x-ts-const": "ModelProviderCredentialStates",
        "x-enum-varnames": [
          "ModelProviderCredentialStateValid",
          "ModelProviderCredentialStateExpiring",
          "ModelProviderCredentialStateExpired",
          "ModelProviderCredentialStateRevoked",
          "ModelProviderCredentialStateUnknown"
        ]
      },
      "ModelProviderQuotaState": {
        "type": "string",
        "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
        "enum": [
          "ok",
          "low",
          "exhausted",
          "unknown"
        ],
        "x-ts-const": "ModelProviderQuotaStates",
        "x-enum-varnames": [
          "ModelProviderQuotaStateOk",
          "ModelProviderQuotaStateLow",
          "ModelProviderQuotaStateExhausted",
          "ModelProviderQuotaStateUnknown"
        ]
      },
      "ModelProviderQuotaSource": {
        "type": "string",
        "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
        "enum": [
          "provider_headers",
          "provider_error",
          "not_exposed"
        ],
        "x-enum-varnames": [
          "ModelProviderQuotaSourceProviderHeaders",
          "ModelProviderQuotaSourceProviderError",
          "ModelProviderQuotaSourceNotExposed"
        ]
      },
      "ModelProviderQuota": {
        "type": "object",
        "additionalProperties": false,
        "description": "Capacity left with the provider. A figure the provider does not report is omitted, never sent as zero. When the provider reports several limits of one kind, the figures are those of the limit closest to running out.",
        "required": [
          "state",
          "source"
        ],
        "properties": {
          "state": {
            "x-order": 1,
            "type": "string",
            "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
            "enum": [
              "ok",
              "low",
              "exhausted",
              "unknown"
            ],
            "x-ts-const": "ModelProviderQuotaStates",
            "x-enum-varnames": [
              "ModelProviderQuotaStateOk",
              "ModelProviderQuotaStateLow",
              "ModelProviderQuotaStateExhausted",
              "ModelProviderQuotaStateUnknown"
            ]
          },
          "source": {
            "x-order": 2,
            "type": "string",
            "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
            "enum": [
              "provider_headers",
              "provider_error",
              "not_exposed"
            ],
            "x-enum-varnames": [
              "ModelProviderQuotaSourceProviderHeaders",
              "ModelProviderQuotaSourceProviderError",
              "ModelProviderQuotaSourceNotExposed"
            ]
          },
          "requestsRemaining": {
            "type": "integer",
            "format": "int64",
            "description": "Requests left in the current window.",
            "minimum": 0,
            "x-order": 3
          },
          "requestsLimit": {
            "type": "integer",
            "format": "int64",
            "description": "Requests allowed in one window.",
            "minimum": 0,
            "x-order": 4
          },
          "tokensRemaining": {
            "type": "integer",
            "format": "int64",
            "description": "Tokens left in the current window.",
            "minimum": 0,
            "x-order": 5
          },
          "tokensLimit": {
            "type": "integer",
            "format": "int64",
            "description": "Tokens allowed in one window.",
            "minimum": 0,
            "x-order": 6
          },
          "resetAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the capacity is next restored.",
            "x-order": 7
          }
        }
      },
      "ModelProviderWarningCode": {
        "type": "string",
        "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
        "enum": [
          "quota_nearing_limit",
          "credential_expiring"
        ],
        "x-ts-const": "ModelProviderWarningCodes",
        "x-enum-varnames": [
          "ModelProviderWarningCodeQuotaNearingLimit",
          "ModelProviderWarningCodeCredentialExpiring"
        ]
      },
      "ModelProviderWarning": {
        "type": "object",
        "additionalProperties": false,
        "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
        "required": [
          "code"
        ],
        "properties": {
          "code": {
            "x-order": 1,
            "type": "string",
            "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
            "enum": [
              "quota_nearing_limit",
              "credential_expiring"
            ],
            "x-ts-const": "ModelProviderWarningCodes",
            "x-enum-varnames": [
              "ModelProviderWarningCodeQuotaNearingLimit",
              "ModelProviderWarningCodeCredentialExpiring"
            ]
          }
        }
      },
      "ModelProviderConnectionPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "The client-settable fields of a new connection.",
        "required": [
          "name",
          "kind",
          "defaultModel",
          "secret"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Name of the connection. Surrounding whitespace is removed. It must be unique among the organization's live connections, compared without case.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "\\S",
            "x-order": 1
          },
          "kind": {
            "x-order": 2,
            "type": "string",
            "description": "Which model provider a connection calls. `xai` is the one kind for xAI, Grok and Cursor used through the same account; there is no `grok` or `cursor` kind. `openai-compatible` is any public https endpoint that speaks the OpenAI API, and is the only kind with a `baseUrl`. `x-enumTitles` holds the name to show a person, and `x-auth-methods` the credentials each kind supports.",
            "enum": [
              "openai",
              "anthropic",
              "gemini",
              "xai",
              "meta",
              "openai-compatible"
            ],
            "x-ts-const": "ModelProviderKinds",
            "x-enum-varnames": [
              "ModelProviderKindOpenai",
              "ModelProviderKindAnthropic",
              "ModelProviderKindGemini",
              "ModelProviderKindXai",
              "ModelProviderKindMeta",
              "ModelProviderKindOpenaiCompatible"
            ],
            "x-enumTitles": {
              "openai": "OpenAI",
              "anthropic": "Anthropic",
              "gemini": "Google Gemini",
              "xai": "xAI (Grok, Cursor)",
              "meta": "Meta",
              "openai-compatible": "OpenAI-compatible endpoint"
            },
            "x-auth-methods": {
              "openai": [
                "api_key"
              ],
              "anthropic": [
                "api_key"
              ],
              "gemini": [
                "api_key",
                "oauth"
              ],
              "xai": [
                "api_key",
                "oauth"
              ],
              "meta": [
                "api_key"
              ],
              "openai-compatible": [
                "api_key"
              ]
            }
          },
          "defaultModel": {
            "type": "string",
            "description": "Model used when a generate call names none. Free-form: it is not checked against the provider's list.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "\\S",
            "x-order": 3
          },
          "baseUrl": {
            "type": "string",
            "format": "uri",
            "description": "Base URL of the endpoint, `https` only and publicly reachable, with no user name, query or fragment. Required when `kind` is `openai-compatible` and refused with `400` for every other kind; the server enforces this, the schema does not.",
            "maxLength": 2048,
            "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
            "x-go-name": "BaseURL",
            "x-order": 4
          },
          "secret": {
            "type": "string",
            "description": "The API key. Write-only: no response carries it, masked or not. The placeholder `***` is refused.",
            "minLength": 1,
            "maxLength": 4096,
            "not": {
              "enum": [
                "***"
              ]
            },
            "x-order": 5
          }
        }
      },
      "ModelProviderConnectionUpdatePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "The client-settable fields of an existing connection. It replaces them all, except that an omitted `secret` keeps the stored one. `kind` is absent because it cannot be changed.",
        "required": [
          "name",
          "defaultModel"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Name of the connection, under the same uniqueness rule as on create.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "\\S",
            "x-order": 1
          },
          "defaultModel": {
            "type": "string",
            "description": "Model used when a generate call names none.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "\\S",
            "x-order": 2
          },
          "baseUrl": {
            "type": "string",
            "format": "uri",
            "description": "Base URL of the endpoint, under the same rules as on create. It is required for an `openai-compatible` connection even when it stays the same. A value that differs from the stored one requires `secret` in the same request; without it the server answers `400`.",
            "maxLength": 2048,
            "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
            "x-go-name": "BaseURL",
            "x-order": 3
          },
          "secret": {
            "type": "string",
            "description": "A new API key. Omit it to keep the stored one, unless `baseUrl` changes. The placeholder `***` is refused.",
            "minLength": 1,
            "maxLength": 4096,
            "not": {
              "enum": [
                "***"
              ]
            },
            "x-order": 4
          }
        }
      },
      "ModelProviderConnectionList": {
        "type": "object",
        "additionalProperties": false,
        "description": "The model-provider connections of one organization.",
        "required": [
          "connections"
        ],
        "properties": {
          "connections": {
            "type": "array",
            "description": "The connections.",
            "items": {
              "title": "Model Provider Connection Schema",
              "description": "An organization's connection to an AI model provider it brings itself, as the\nserver returns it. It is stored on the organization's `model-provider`\nenvironment. The credential is never returned: this schema has no property\nfor it, not even a masked one.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "environmentId",
                "name",
                "kind",
                "defaultModel",
                "authMethod",
                "status",
                "credentialState",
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
                  "x-order": 2
                },
                "environmentId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "EnvironmentID",
                  "x-order": 3
                },
                "name": {
                  "type": "string",
                  "description": "Name of the connection, unique among the organization's live connections when compared without case and without surrounding whitespace.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-order": 4
                },
                "kind": {
                  "description": "Which model provider the connection calls. Fixed when the connection is created.",
                  "x-order": 5,
                  "type": "string",
                  "enum": [
                    "openai",
                    "anthropic",
                    "gemini",
                    "xai",
                    "meta",
                    "openai-compatible"
                  ],
                  "x-ts-const": "ModelProviderKinds",
                  "x-enum-varnames": [
                    "ModelProviderKindOpenai",
                    "ModelProviderKindAnthropic",
                    "ModelProviderKindGemini",
                    "ModelProviderKindXai",
                    "ModelProviderKindMeta",
                    "ModelProviderKindOpenaiCompatible"
                  ],
                  "x-enumTitles": {
                    "openai": "OpenAI",
                    "anthropic": "Anthropic",
                    "gemini": "Google Gemini",
                    "xai": "xAI (Grok, Cursor)",
                    "meta": "Meta",
                    "openai-compatible": "OpenAI-compatible endpoint"
                  },
                  "x-auth-methods": {
                    "openai": [
                      "api_key"
                    ],
                    "anthropic": [
                      "api_key"
                    ],
                    "gemini": [
                      "api_key",
                      "oauth"
                    ],
                    "xai": [
                      "api_key",
                      "oauth"
                    ],
                    "meta": [
                      "api_key"
                    ],
                    "openai-compatible": [
                      "api_key"
                    ]
                  }
                },
                "defaultModel": {
                  "type": "string",
                  "description": "Model used when a generate call names none. Free-form: it is the provider's own model name and is not checked against a list.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-order": 6
                },
                "baseUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Base URL of the endpoint. Present only when `kind` is `openai-compatible`.",
                  "maxLength": 2048,
                  "pattern": "^https://[^/\\s@?#]+(/[^\\s?#]*)?$",
                  "x-go-name": "BaseURL",
                  "x-order": 7
                },
                "authMethod": {
                  "description": "Which kind of credential the connection holds.",
                  "x-order": 8,
                  "type": "string",
                  "enum": [
                    "api_key",
                    "oauth"
                  ],
                  "x-ts-const": "ModelProviderAuthMethods",
                  "x-enum-varnames": [
                    "ModelProviderAuthMethodAPIKey",
                    "ModelProviderAuthMethodOauth"
                  ]
                },
                "status": {
                  "description": "Result of the last verification.",
                  "x-order": 9,
                  "type": "string",
                  "enum": [
                    "registered",
                    "connected",
                    "disconnected"
                  ],
                  "x-ts-const": "ModelProviderConnectionStatuses",
                  "x-enum-varnames": [
                    "ModelProviderConnectionStatusRegistered",
                    "ModelProviderConnectionStatusConnected",
                    "ModelProviderConnectionStatusDisconnected"
                  ]
                },
                "verifiedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time of the last verification, whatever its result. Omitted while `status` is `registered`.",
                  "x-order": 10
                },
                "lastFailure": {
                  "description": "Why the last verification failed. Present exactly when `status` is `disconnected`.",
                  "x-order": 11,
                  "type": "string",
                  "enum": [
                    "auth_invalid",
                    "credential_expired",
                    "credential_revoked",
                    "permission_denied",
                    "rate_limited",
                    "quota_exceeded",
                    "model_not_found",
                    "invalid_request",
                    "content_filtered",
                    "context_length_exceeded",
                    "provider_unavailable",
                    "timeout",
                    "network_error",
                    "unknown"
                  ],
                  "x-ts-const": "ModelProviderFailures",
                  "x-enum-varnames": [
                    "ModelProviderFailureAuthInvalid",
                    "ModelProviderFailureCredentialExpired",
                    "ModelProviderFailureCredentialRevoked",
                    "ModelProviderFailurePermissionDenied",
                    "ModelProviderFailureRateLimited",
                    "ModelProviderFailureQuotaExceeded",
                    "ModelProviderFailureModelNotFound",
                    "ModelProviderFailureInvalidRequest",
                    "ModelProviderFailureContentFiltered",
                    "ModelProviderFailureContextLengthExceeded",
                    "ModelProviderFailureProviderUnavailable",
                    "ModelProviderFailureTimeout",
                    "ModelProviderFailureNetworkError",
                    "ModelProviderFailureUnknown"
                  ],
                  "x-enumDescriptions": {
                    "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
                    "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
                    "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
                    "permission_denied": "The credential is valid but may not do this, such as use this model.",
                    "rate_limited": "Too many requests or tokens in a short window. Retryable.",
                    "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
                    "model_not_found": "The provider has no such model for this credential.",
                    "invalid_request": "The provider refused the request as malformed or unsupported.",
                    "content_filtered": "The provider's content policy stopped the request or the answer.",
                    "context_length_exceeded": "The messages are longer than the model accepts.",
                    "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
                    "timeout": "The provider did not answer in time. Retryable.",
                    "network_error": "The provider could not be reached. Retryable.",
                    "unknown": "A failure that fits no other value."
                  }
                },
                "credentialState": {
                  "description": "State of the credential at the last verification. `unknown` while `status` is `registered`.",
                  "x-order": 12,
                  "type": "string",
                  "enum": [
                    "valid",
                    "expiring",
                    "expired",
                    "revoked",
                    "unknown"
                  ],
                  "x-ts-const": "ModelProviderCredentialStates",
                  "x-enum-varnames": [
                    "ModelProviderCredentialStateValid",
                    "ModelProviderCredentialStateExpiring",
                    "ModelProviderCredentialStateExpired",
                    "ModelProviderCredentialStateRevoked",
                    "ModelProviderCredentialStateUnknown"
                  ]
                },
                "credentialExpiresAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
                  "x-order": 13
                },
                "quota": {
                  "description": "Capacity left at the last verification. Omitted means the same as a `state` of `unknown`.",
                  "x-order": 14,
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "state",
                    "source"
                  ],
                  "properties": {
                    "state": {
                      "x-order": 1,
                      "type": "string",
                      "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                      "enum": [
                        "ok",
                        "low",
                        "exhausted",
                        "unknown"
                      ],
                      "x-ts-const": "ModelProviderQuotaStates",
                      "x-enum-varnames": [
                        "ModelProviderQuotaStateOk",
                        "ModelProviderQuotaStateLow",
                        "ModelProviderQuotaStateExhausted",
                        "ModelProviderQuotaStateUnknown"
                      ]
                    },
                    "source": {
                      "x-order": 2,
                      "type": "string",
                      "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                      "enum": [
                        "provider_headers",
                        "provider_error",
                        "not_exposed"
                      ],
                      "x-enum-varnames": [
                        "ModelProviderQuotaSourceProviderHeaders",
                        "ModelProviderQuotaSourceProviderError",
                        "ModelProviderQuotaSourceNotExposed"
                      ]
                    },
                    "requestsRemaining": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Requests left in the current window.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "requestsLimit": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Requests allowed in one window.",
                      "minimum": 0,
                      "x-order": 4
                    },
                    "tokensRemaining": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Tokens left in the current window.",
                      "minimum": 0,
                      "x-order": 5
                    },
                    "tokensLimit": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Tokens allowed in one window.",
                      "minimum": 0,
                      "x-order": 6
                    },
                    "resetAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the capacity is next restored.",
                      "x-order": 7
                    }
                  }
                },
                "warnings": {
                  "type": "array",
                  "description": "Warnings raised by the last verification. Omitted or empty when there are none.",
                  "maxItems": 20,
                  "items": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
                    "required": [
                      "code"
                    ],
                    "properties": {
                      "code": {
                        "x-order": 1,
                        "type": "string",
                        "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                        "enum": [
                          "quota_nearing_limit",
                          "credential_expiring"
                        ],
                        "x-ts-const": "ModelProviderWarningCodes",
                        "x-enum-varnames": [
                          "ModelProviderWarningCodeQuotaNearingLimit",
                          "ModelProviderWarningCodeCredentialExpiring"
                        ]
                      }
                    }
                  },
                  "x-order": 15
                },
                "createdByUserId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "CreatedByUserID",
                  "x-order": 16
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the connection was created.",
                  "x-order": 17
                },
                "updatedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the connection was last updated.",
                  "x-order": 18
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the connection was deleted. A deleted connection is never returned by the API.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "deletedAt,omitempty"
                  },
                  "x-order": 19
                }
              }
            }
          }
        }
      },
      "ModelProviderVerification": {
        "type": "object",
        "additionalProperties": false,
        "description": "Result of verifying a connection.",
        "required": [
          "status",
          "verifiedAt",
          "credentialState",
          "warnings"
        ],
        "properties": {
          "status": {
            "x-order": 1,
            "type": "string",
            "description": "Result of one verification.",
            "enum": [
              "connected",
              "disconnected"
            ],
            "x-enum-varnames": [
              "ModelProviderVerificationStatusConnected",
              "ModelProviderVerificationStatusDisconnected"
            ]
          },
          "verifiedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time of the verification.",
            "x-order": 2
          },
          "failure": {
            "description": "Why the verification failed. Present exactly when `status` is `disconnected`.",
            "x-order": 3,
            "type": "string",
            "enum": [
              "auth_invalid",
              "credential_expired",
              "credential_revoked",
              "permission_denied",
              "rate_limited",
              "quota_exceeded",
              "model_not_found",
              "invalid_request",
              "content_filtered",
              "context_length_exceeded",
              "provider_unavailable",
              "timeout",
              "network_error",
              "unknown"
            ],
            "x-ts-const": "ModelProviderFailures",
            "x-enum-varnames": [
              "ModelProviderFailureAuthInvalid",
              "ModelProviderFailureCredentialExpired",
              "ModelProviderFailureCredentialRevoked",
              "ModelProviderFailurePermissionDenied",
              "ModelProviderFailureRateLimited",
              "ModelProviderFailureQuotaExceeded",
              "ModelProviderFailureModelNotFound",
              "ModelProviderFailureInvalidRequest",
              "ModelProviderFailureContentFiltered",
              "ModelProviderFailureContextLengthExceeded",
              "ModelProviderFailureProviderUnavailable",
              "ModelProviderFailureTimeout",
              "ModelProviderFailureNetworkError",
              "ModelProviderFailureUnknown"
            ],
            "x-enumDescriptions": {
              "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
              "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
              "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
              "permission_denied": "The credential is valid but may not do this, such as use this model.",
              "rate_limited": "Too many requests or tokens in a short window. Retryable.",
              "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
              "model_not_found": "The provider has no such model for this credential.",
              "invalid_request": "The provider refused the request as malformed or unsupported.",
              "content_filtered": "The provider's content policy stopped the request or the answer.",
              "context_length_exceeded": "The messages are longer than the model accepts.",
              "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
              "timeout": "The provider did not answer in time. Retryable.",
              "network_error": "The provider could not be reached. Retryable.",
              "unknown": "A failure that fits no other value."
            }
          },
          "credentialState": {
            "x-order": 4,
            "type": "string",
            "description": "What is known about the credential's lifetime. `unknown` means the connection has not been verified yet or the provider gave no way to tell, and must never be shown or treated as valid.",
            "enum": [
              "valid",
              "expiring",
              "expired",
              "revoked",
              "unknown"
            ],
            "x-ts-const": "ModelProviderCredentialStates",
            "x-enum-varnames": [
              "ModelProviderCredentialStateValid",
              "ModelProviderCredentialStateExpiring",
              "ModelProviderCredentialStateExpired",
              "ModelProviderCredentialStateRevoked",
              "ModelProviderCredentialStateUnknown"
            ]
          },
          "credentialExpiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the credential expires. Omitted when the provider does not report one, which does not mean that the credential never expires.",
            "x-order": 5
          },
          "quota": {
            "description": "Capacity left. Omitted means the same as a `state` of `unknown`.",
            "x-order": 6,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "state",
              "source"
            ],
            "properties": {
              "state": {
                "x-order": 1,
                "type": "string",
                "description": "How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.",
                "enum": [
                  "ok",
                  "low",
                  "exhausted",
                  "unknown"
                ],
                "x-ts-const": "ModelProviderQuotaStates",
                "x-enum-varnames": [
                  "ModelProviderQuotaStateOk",
                  "ModelProviderQuotaStateLow",
                  "ModelProviderQuotaStateExhausted",
                  "ModelProviderQuotaStateUnknown"
                ]
              },
              "source": {
                "x-order": 2,
                "type": "string",
                "description": "Where the quota was read: the provider's response headers, the provider's error answer, or nowhere because the provider does not expose it.",
                "enum": [
                  "provider_headers",
                  "provider_error",
                  "not_exposed"
                ],
                "x-enum-varnames": [
                  "ModelProviderQuotaSourceProviderHeaders",
                  "ModelProviderQuotaSourceProviderError",
                  "ModelProviderQuotaSourceNotExposed"
                ]
              },
              "requestsRemaining": {
                "type": "integer",
                "format": "int64",
                "description": "Requests left in the current window.",
                "minimum": 0,
                "x-order": 3
              },
              "requestsLimit": {
                "type": "integer",
                "format": "int64",
                "description": "Requests allowed in one window.",
                "minimum": 0,
                "x-order": 4
              },
              "tokensRemaining": {
                "type": "integer",
                "format": "int64",
                "description": "Tokens left in the current window.",
                "minimum": 0,
                "x-order": 5
              },
              "tokensLimit": {
                "type": "integer",
                "format": "int64",
                "description": "Tokens allowed in one window.",
                "minimum": 0,
                "x-order": 6
              },
              "resetAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the capacity is next restored.",
                "x-order": 7
              }
            }
          },
          "warnings": {
            "type": "array",
            "description": "What stops the connection from working, now or soon. Empty when nothing is known.",
            "maxItems": 20,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
              "required": [
                "code"
              ],
              "properties": {
                "code": {
                  "x-order": 1,
                  "type": "string",
                  "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                  "enum": [
                    "quota_nearing_limit",
                    "credential_expiring"
                  ],
                  "x-ts-const": "ModelProviderWarningCodes",
                  "x-enum-varnames": [
                    "ModelProviderWarningCodeQuotaNearingLimit",
                    "ModelProviderWarningCodeCredentialExpiring"
                  ]
                }
              }
            },
            "x-order": 7
          }
        }
      },
      "ModelProviderModel": {
        "type": "object",
        "additionalProperties": false,
        "description": "One model the provider listed.",
        "required": [
          "id"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "The provider's name for the model, as sent in `model` and `defaultModel`.",
            "minLength": 1,
            "maxLength": 255,
            "x-id-format": "external",
            "x-go-name": "ID",
            "x-order": 1
          },
          "displayName": {
            "type": "string",
            "description": "Name to show a person. Omitted when the provider gives none.",
            "maxLength": 255,
            "x-order": 2
          }
        }
      },
      "ModelProviderModelList": {
        "type": "object",
        "additionalProperties": false,
        "description": "The models a provider listed for one connection. Advisory, never a limit on what may be called.",
        "required": [
          "models"
        ],
        "properties": {
          "models": {
            "type": "array",
            "description": "The models, in the provider's order.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One model the provider listed.",
              "required": [
                "id"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "The provider's name for the model, as sent in `model` and `defaultModel`.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-id-format": "external",
                  "x-go-name": "ID",
                  "x-order": 1
                },
                "displayName": {
                  "type": "string",
                  "description": "Name to show a person. Omitted when the provider gives none.",
                  "maxLength": 255,
                  "x-order": 2
                }
              }
            }
          }
        }
      },
      "ModelProviderMessageRole": {
        "type": "string",
        "description": "Who a message is from. `system` holds instructions to the model.",
        "enum": [
          "system",
          "user",
          "assistant"
        ],
        "x-enum-varnames": [
          "ModelProviderMessageRoleSystem",
          "ModelProviderMessageRoleUser",
          "ModelProviderMessageRoleAssistant"
        ]
      },
      "ModelProviderMessagePart": {
        "type": "object",
        "additionalProperties": false,
        "description": "One part of a message. A `text` part carries `text` only; an `image` part carries `mediaType` and `data` only. The server refuses any other combination with `400`; the schema does not enforce it.",
        "required": [
          "type"
        ],
        "properties": {
          "type": {
            "type": "string",
            "description": "What the part is.",
            "enum": [
              "text",
              "image"
            ],
            "x-enum-varnames": [
              "ModelProviderMessagePartTypeText",
              "ModelProviderMessagePartTypeImage"
            ],
            "x-order": 1
          },
          "text": {
            "type": "string",
            "description": "The text of a `text` part.",
            "minLength": 1,
            "maxLength": 1000000,
            "x-order": 2
          },
          "mediaType": {
            "type": "string",
            "description": "Media type of the image.",
            "enum": [
              "image/png",
              "image/jpeg",
              "image/webp",
              "image/gif"
            ],
            "x-enum-varnames": [
              "ModelProviderImageMediaTypePng",
              "ModelProviderImageMediaTypeJpeg",
              "ModelProviderImageMediaTypeWebp",
              "ModelProviderImageMediaTypeGif"
            ],
            "x-order": 3
          },
          "data": {
            "type": "string",
            "format": "byte",
            "description": "The image itself, base64 encoded. An image is never given by URL, so that neither the server nor the provider fetches an address the caller chose.",
            "minLength": 1,
            "maxLength": 10485760,
            "x-order": 4
          }
        }
      },
      "ModelProviderMessage": {
        "type": "object",
        "additionalProperties": false,
        "description": "One message of the conversation. Only a `user` message may have image parts.",
        "required": [
          "role",
          "content"
        ],
        "properties": {
          "role": {
            "x-order": 1,
            "type": "string",
            "description": "Who a message is from. `system` holds instructions to the model.",
            "enum": [
              "system",
              "user",
              "assistant"
            ],
            "x-enum-varnames": [
              "ModelProviderMessageRoleSystem",
              "ModelProviderMessageRoleUser",
              "ModelProviderMessageRoleAssistant"
            ]
          },
          "content": {
            "type": "array",
            "description": "The parts of the message, in order.",
            "minItems": 1,
            "maxItems": 100,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One part of a message. A `text` part carries `text` only; an `image` part carries `mediaType` and `data` only. The server refuses any other combination with `400`; the schema does not enforce it.",
              "required": [
                "type"
              ],
              "properties": {
                "type": {
                  "type": "string",
                  "description": "What the part is.",
                  "enum": [
                    "text",
                    "image"
                  ],
                  "x-enum-varnames": [
                    "ModelProviderMessagePartTypeText",
                    "ModelProviderMessagePartTypeImage"
                  ],
                  "x-order": 1
                },
                "text": {
                  "type": "string",
                  "description": "The text of a `text` part.",
                  "minLength": 1,
                  "maxLength": 1000000,
                  "x-order": 2
                },
                "mediaType": {
                  "type": "string",
                  "description": "Media type of the image.",
                  "enum": [
                    "image/png",
                    "image/jpeg",
                    "image/webp",
                    "image/gif"
                  ],
                  "x-enum-varnames": [
                    "ModelProviderImageMediaTypePng",
                    "ModelProviderImageMediaTypeJpeg",
                    "ModelProviderImageMediaTypeWebp",
                    "ModelProviderImageMediaTypeGif"
                  ],
                  "x-order": 3
                },
                "data": {
                  "type": "string",
                  "format": "byte",
                  "description": "The image itself, base64 encoded. An image is never given by URL, so that neither the server nor the provider fetches an address the caller chose.",
                  "minLength": 1,
                  "maxLength": 10485760,
                  "x-order": 4
                }
              }
            },
            "x-order": 2
          }
        }
      },
      "ModelProviderGeneratePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "What to generate, and with which connection.",
        "required": [
          "connectionId",
          "messages"
        ],
        "properties": {
          "connectionId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ConnectionID",
            "x-order": 1
          },
          "model": {
            "type": "string",
            "description": "Model to use instead of the connection's `defaultModel`. Free-form.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "\\S",
            "x-order": 2
          },
          "messages": {
            "type": "array",
            "description": "The conversation, oldest message first.",
            "minItems": 1,
            "maxItems": 1000,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "One message of the conversation. Only a `user` message may have image parts.",
              "required": [
                "role",
                "content"
              ],
              "properties": {
                "role": {
                  "x-order": 1,
                  "type": "string",
                  "description": "Who a message is from. `system` holds instructions to the model.",
                  "enum": [
                    "system",
                    "user",
                    "assistant"
                  ],
                  "x-enum-varnames": [
                    "ModelProviderMessageRoleSystem",
                    "ModelProviderMessageRoleUser",
                    "ModelProviderMessageRoleAssistant"
                  ]
                },
                "content": {
                  "type": "array",
                  "description": "The parts of the message, in order.",
                  "minItems": 1,
                  "maxItems": 100,
                  "items": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One part of a message. A `text` part carries `text` only; an `image` part carries `mediaType` and `data` only. The server refuses any other combination with `400`; the schema does not enforce it.",
                    "required": [
                      "type"
                    ],
                    "properties": {
                      "type": {
                        "type": "string",
                        "description": "What the part is.",
                        "enum": [
                          "text",
                          "image"
                        ],
                        "x-enum-varnames": [
                          "ModelProviderMessagePartTypeText",
                          "ModelProviderMessagePartTypeImage"
                        ],
                        "x-order": 1
                      },
                      "text": {
                        "type": "string",
                        "description": "The text of a `text` part.",
                        "minLength": 1,
                        "maxLength": 1000000,
                        "x-order": 2
                      },
                      "mediaType": {
                        "type": "string",
                        "description": "Media type of the image.",
                        "enum": [
                          "image/png",
                          "image/jpeg",
                          "image/webp",
                          "image/gif"
                        ],
                        "x-enum-varnames": [
                          "ModelProviderImageMediaTypePng",
                          "ModelProviderImageMediaTypeJpeg",
                          "ModelProviderImageMediaTypeWebp",
                          "ModelProviderImageMediaTypeGif"
                        ],
                        "x-order": 3
                      },
                      "data": {
                        "type": "string",
                        "format": "byte",
                        "description": "The image itself, base64 encoded. An image is never given by URL, so that neither the server nor the provider fetches an address the caller chose.",
                        "minLength": 1,
                        "maxLength": 10485760,
                        "x-order": 4
                      }
                    }
                  },
                  "x-order": 2
                }
              }
            },
            "x-order": 3
          },
          "maxTokens": {
            "type": "integer",
            "description": "Most tokens to generate. A value above the server's ceiling is refused with `400`. When omitted, the server applies its ceiling.",
            "minimum": 1,
            "x-order": 4
          }
        }
      },
      "ModelProviderFinishReason": {
        "type": "string",
        "description": "Why the model stopped. `stop` means it finished, `length` that it reached the token limit and the text is cut short, and `unknown` that the provider gave no reason the contract names. An answer stopped by the provider's content policy is the failure `content_filtered`.",
        "enum": [
          "stop",
          "length",
          "unknown"
        ],
        "x-enum-varnames": [
          "ModelProviderFinishReasonStop",
          "ModelProviderFinishReasonLength",
          "ModelProviderFinishReasonUnknown"
        ]
      },
      "ModelProviderGenerateResult": {
        "type": "object",
        "additionalProperties": false,
        "description": "The generated text.",
        "required": [
          "connectionId",
          "model",
          "text",
          "finishReason",
          "warnings"
        ],
        "properties": {
          "connectionId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ConnectionID",
            "x-order": 1
          },
          "model": {
            "type": "string",
            "description": "Model that was requested from the provider, either `model` or the connection's `defaultModel`.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 2
          },
          "text": {
            "type": "string",
            "description": "The generated text. It may be empty.",
            "maxLength": 10485760,
            "x-order": 3
          },
          "finishReason": {
            "x-order": 4,
            "type": "string",
            "description": "Why the model stopped. `stop` means it finished, `length` that it reached the token limit and the text is cut short, and `unknown` that the provider gave no reason the contract names. An answer stopped by the provider's content policy is the failure `content_filtered`.",
            "enum": [
              "stop",
              "length",
              "unknown"
            ],
            "x-enum-varnames": [
              "ModelProviderFinishReasonStop",
              "ModelProviderFinishReasonLength",
              "ModelProviderFinishReasonUnknown"
            ]
          },
          "warnings": {
            "type": "array",
            "description": "What stops the connection from working, now or soon. Empty when nothing is known.",
            "maxItems": 20,
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "Something that stops the connection from working, now or soon. It never makes a call fail.",
              "required": [
                "code"
              ],
              "properties": {
                "code": {
                  "x-order": 1,
                  "type": "string",
                  "description": "What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.",
                  "enum": [
                    "quota_nearing_limit",
                    "credential_expiring"
                  ],
                  "x-ts-const": "ModelProviderWarningCodes",
                  "x-enum-varnames": [
                    "ModelProviderWarningCodeQuotaNearingLimit",
                    "ModelProviderWarningCodeCredentialExpiring"
                  ]
                }
              }
            },
            "x-order": 5
          }
        }
      },
      "ModelProviderCallError": {
        "type": "object",
        "additionalProperties": false,
        "description": "A MeshKit error body that also says why the provider call failed. It never repeats the provider's own answer, which for a custom endpoint is text from a host the server does not know.",
        "required": [
          "error",
          "failure"
        ],
        "properties": {
          "error": {
            "type": "string",
            "description": "The sentence the caller is shown.",
            "minLength": 1,
            "maxLength": 1000,
            "x-order": 1
          },
          "failure": {
            "x-order": 2,
            "type": "string",
            "description": "Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.",
            "enum": [
              "auth_invalid",
              "credential_expired",
              "credential_revoked",
              "permission_denied",
              "rate_limited",
              "quota_exceeded",
              "model_not_found",
              "invalid_request",
              "content_filtered",
              "context_length_exceeded",
              "provider_unavailable",
              "timeout",
              "network_error",
              "unknown"
            ],
            "x-ts-const": "ModelProviderFailures",
            "x-enum-varnames": [
              "ModelProviderFailureAuthInvalid",
              "ModelProviderFailureCredentialExpired",
              "ModelProviderFailureCredentialRevoked",
              "ModelProviderFailurePermissionDenied",
              "ModelProviderFailureRateLimited",
              "ModelProviderFailureQuotaExceeded",
              "ModelProviderFailureModelNotFound",
              "ModelProviderFailureInvalidRequest",
              "ModelProviderFailureContentFiltered",
              "ModelProviderFailureContextLengthExceeded",
              "ModelProviderFailureProviderUnavailable",
              "ModelProviderFailureTimeout",
              "ModelProviderFailureNetworkError",
              "ModelProviderFailureUnknown"
            ],
            "x-enumDescriptions": {
              "auth_invalid": "The provider does not accept the credential and does not say that it expired or was revoked.",
              "credential_expired": "The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt`.",
              "credential_revoked": "The key, team or account is blocked, disabled or deleted.",
              "permission_denied": "The credential is valid but may not do this, such as use this model.",
              "rate_limited": "Too many requests or tokens in a short window. Retryable.",
              "quota_exceeded": "No capacity left, such as a spend cap, a billing stop or no credits.",
              "model_not_found": "The provider has no such model for this credential.",
              "invalid_request": "The provider refused the request as malformed or unsupported.",
              "content_filtered": "The provider's content policy stopped the request or the answer.",
              "context_length_exceeded": "The messages are longer than the model accepts.",
              "provider_unavailable": "The provider answered with a server error or said it is overloaded. Retryable.",
              "timeout": "The provider did not answer in time. Retryable.",
              "network_error": "The provider could not be reached. Retryable.",
              "unknown": "A failure that fits no other value."
            }
          },
          "code": {
            "type": "string",
            "description": "MeshKit error code. It is not a stable part of this contract; use `failure`.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 3
          },
          "severity": {
            "type": "string",
            "description": "MeshKit severity name. Omitted when MeshKit reports none.",
            "enum": [
              "emergency",
              "alert",
              "critical",
              "fatal"
            ],
            "x-enum-varnames": [
              "ModelProviderCallErrorSeverityEmergency",
              "ModelProviderCallErrorSeverityAlert",
              "ModelProviderCallErrorSeverityCritical",
              "ModelProviderCallErrorSeverityFatal"
            ],
            "x-order": 4
          },
          "probableCause": {
            "type": "array",
            "description": "MeshKit's probable causes of the error.",
            "items": {
              "type": "string"
            },
            "x-order": 5
          },
          "suggestedRemediation": {
            "type": "array",
            "description": "MeshKit's suggested remediations for the error.",
            "items": {
              "type": "string"
            },
            "x-order": 6
          }
        }
      }
    }
  }
};

export default ModelProviderSchema;
