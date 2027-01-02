/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const IdentityProviderSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "IdentityProvider",
    "description": "OpenAPI schema for bring-your-own single sign-on. An organization registers its own GitHub, Google or OpenID Connect application so that its members sign in through it. The connections are kept on a per-organization identity-providers environment.",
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
      "name": "IdentityProviders",
      "description": "Operations on an organization's own identity providers."
    }
  ],
  "paths": {
    "/api/orgs/{orgId}/environments/identity-providers": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "IdentityProviders"
        ],
        "operationId": "getIdentityProvidersEnvironment",
        "summary": "Get the identity-providers environment",
        "description": "Retrieves the dedicated identity-providers environment for the specified organization.",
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
            "description": "The organization's identity-providers environment.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The organization's identity-providers environment as returned by the BYOC SSO routes.",
                  "required": [
                    "id",
                    "name",
                    "orgId"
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
                    "name": {
                      "description": "Name of the environment.",
                      "type": "string",
                      "maxLength": 100,
                      "x-order": 2
                    },
                    "description": {
                      "description": "Description of the environment.",
                      "type": "string",
                      "maxLength": 1000,
                      "x-order": 3
                    },
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
                      "x-order": 4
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
                      "x-order": 5
                    },
                    "createdAt": {
                      "description": "Time the environment was created.",
                      "type": "string",
                      "format": "date-time",
                      "x-order": 6
                    },
                    "updatedAt": {
                      "description": "Time the environment was last updated.",
                      "type": "string",
                      "format": "date-time",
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
          "IdentityProviders"
        ],
        "operationId": "createIdentityProvidersEnvironment",
        "summary": "Create the identity-providers environment",
        "description": "Creates the dedicated identity-providers environment for the specified organization.",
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
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The organization's identity-providers environment as returned by the BYOC SSO routes.",
                  "required": [
                    "id",
                    "name",
                    "orgId"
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
                    "name": {
                      "description": "Name of the environment.",
                      "type": "string",
                      "maxLength": 100,
                      "x-order": 2
                    },
                    "description": {
                      "description": "Description of the environment.",
                      "type": "string",
                      "maxLength": 1000,
                      "x-order": 3
                    },
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
                      "x-order": 4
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
                      "x-order": 5
                    },
                    "createdAt": {
                      "description": "Time the environment was created.",
                      "type": "string",
                      "format": "date-time",
                      "x-order": 6
                    },
                    "updatedAt": {
                      "description": "Time the environment was last updated.",
                      "type": "string",
                      "format": "date-time",
                      "x-order": 7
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
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The organization's identity-providers environment as returned by the BYOC SSO routes.",
                  "required": [
                    "id",
                    "name",
                    "orgId"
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
                    "name": {
                      "description": "Name of the environment.",
                      "type": "string",
                      "maxLength": 100,
                      "x-order": 2
                    },
                    "description": {
                      "description": "Description of the environment.",
                      "type": "string",
                      "maxLength": 1000,
                      "x-order": 3
                    },
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
                      "x-order": 4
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
                      "x-order": 5
                    },
                    "createdAt": {
                      "description": "Time the environment was created.",
                      "type": "string",
                      "format": "date-time",
                      "x-order": 6
                    },
                    "updatedAt": {
                      "description": "Time the environment was last updated.",
                      "type": "string",
                      "format": "date-time",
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
          "IdentityProviders"
        ],
        "operationId": "deleteIdentityProvidersEnvironment",
        "summary": "Delete the identity-providers environment",
        "description": "Deletes the dedicated identity-providers environment for the specified organization.",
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
          "204": {
            "description": "The environment was deleted."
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
    "/api/orgs/{orgId}/environments/identity-providers/connections": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "IdentityProviders"
        ],
        "operationId": "listIdentityProviderConnections",
        "summary": "List identity provider connections",
        "description": "Returns all identity provider connections configured in the organization's identity-providers environment.",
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
            "description": "The organization's identity provider connections.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "The identity provider connections of one organization.",
                  "required": [
                    "connections"
                  ],
                  "properties": {
                    "connections": {
                      "type": "array",
                      "description": "The connections.",
                      "items": {
                        "title": "Identity Provider Connection Schema",
                        "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "connectionId",
                          "orgId",
                          "environmentId",
                          "provider",
                          "clientId",
                          "clientSecret"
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
                          "orgId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrgID",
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
                          "provider": {
                            "description": "Which identity provider the connection signs in with.",
                            "x-order": 4,
                            "type": "string",
                            "enum": [
                              "github",
                              "google",
                              "oidc"
                            ]
                          },
                          "scopes": {
                            "type": "array",
                            "description": "OAuth scopes requested at sign-in.",
                            "items": {
                              "type": "string",
                              "maxLength": 255
                            },
                            "x-order": 5
                          },
                          "clientId": {
                            "type": "string",
                            "description": "OAuth client ID issued by the identity provider.",
                            "maxLength": 512,
                            "x-id-format": "external",
                            "x-go-name": "ClientID",
                            "x-order": 6
                          },
                          "clientSecret": {
                            "type": "string",
                            "description": "Always the redaction sentinel `***`, never the stored secret.",
                            "maxLength": 3,
                            "pattern": "^\\*\\*\\*$",
                            "x-order": 7
                          },
                          "issuer": {
                            "type": "string",
                            "format": "uri",
                            "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
                            "maxLength": 2048,
                            "x-order": 8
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
                            "x-order": 9
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the connection was created.",
                            "x-order": 10
                          },
                          "updatedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the connection was last updated.",
                            "x-order": 11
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
          "IdentityProviders"
        ],
        "operationId": "createIdentityProviderConnection",
        "summary": "Create an identity provider connection",
        "description": "Creates a new identity provider connection in the organization's identity-providers environment.",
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
                "description": "The client-settable fields of a connection, sent to create one and to replace one.",
                "required": [
                  "provider",
                  "clientId",
                  "clientSecret"
                ],
                "properties": {
                  "provider": {
                    "x-order": 1,
                    "type": "string",
                    "description": "Kind of identity provider.",
                    "enum": [
                      "github",
                      "google",
                      "oidc"
                    ]
                  },
                  "clientId": {
                    "type": "string",
                    "description": "OAuth client ID issued by the identity provider.",
                    "minLength": 1,
                    "maxLength": 512,
                    "x-id-format": "external",
                    "x-go-name": "ClientID",
                    "x-order": 2
                  },
                  "clientSecret": {
                    "type": "string",
                    "description": "OAuth client secret. Write-only: responses carry `***` instead.",
                    "minLength": 1,
                    "maxLength": 2048,
                    "not": {
                      "enum": [
                        "***"
                      ]
                    },
                    "x-order": 3
                  },
                  "scopes": {
                    "type": "array",
                    "description": "OAuth scopes to request at sign-in.",
                    "maxItems": 100,
                    "items": {
                      "type": "string",
                      "description": "One OAuth scope.",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "x-order": 4
                  },
                  "issuer": {
                    "type": "string",
                    "format": "uri",
                    "description": "OpenID Connect issuer URL. Required when `provider` is `oidc`; the schema does not enforce this.",
                    "maxLength": 2048,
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
                  "title": "Identity Provider Connection Schema",
                  "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "connectionId",
                    "orgId",
                    "environmentId",
                    "provider",
                    "clientId",
                    "clientSecret"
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
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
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
                    "provider": {
                      "description": "Which identity provider the connection signs in with.",
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "github",
                        "google",
                        "oidc"
                      ]
                    },
                    "scopes": {
                      "type": "array",
                      "description": "OAuth scopes requested at sign-in.",
                      "items": {
                        "type": "string",
                        "maxLength": 255
                      },
                      "x-order": 5
                    },
                    "clientId": {
                      "type": "string",
                      "description": "OAuth client ID issued by the identity provider.",
                      "maxLength": 512,
                      "x-id-format": "external",
                      "x-go-name": "ClientID",
                      "x-order": 6
                    },
                    "clientSecret": {
                      "type": "string",
                      "description": "Always the redaction sentinel `***`, never the stored secret.",
                      "maxLength": 3,
                      "pattern": "^\\*\\*\\*$",
                      "x-order": 7
                    },
                    "issuer": {
                      "type": "string",
                      "format": "uri",
                      "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
                      "maxLength": 2048,
                      "x-order": 8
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
                      "x-order": 9
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 10
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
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
            "description": "A connection already exists for this provider. Use PUT to rotate it."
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
    "/api/orgs/{orgId}/environments/identity-providers/connections/{providerId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "IdentityProviders"
        ],
        "operationId": "getIdentityProviderConnection",
        "summary": "Get an identity provider connection",
        "description": "Retrieves a specific identity provider connection by providerId.",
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
            "name": "providerId",
            "in": "path",
            "description": "The identity provider the connection signs in with. An organization addresses a connection by its provider, not by `connectionId`.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Kind of identity provider.",
              "enum": [
                "github",
                "google",
                "oidc"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The connection.",
            "content": {
              "application/json": {
                "schema": {
                  "title": "Identity Provider Connection Schema",
                  "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "connectionId",
                    "orgId",
                    "environmentId",
                    "provider",
                    "clientId",
                    "clientSecret"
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
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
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
                    "provider": {
                      "description": "Which identity provider the connection signs in with.",
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "github",
                        "google",
                        "oidc"
                      ]
                    },
                    "scopes": {
                      "type": "array",
                      "description": "OAuth scopes requested at sign-in.",
                      "items": {
                        "type": "string",
                        "maxLength": 255
                      },
                      "x-order": 5
                    },
                    "clientId": {
                      "type": "string",
                      "description": "OAuth client ID issued by the identity provider.",
                      "maxLength": 512,
                      "x-id-format": "external",
                      "x-go-name": "ClientID",
                      "x-order": 6
                    },
                    "clientSecret": {
                      "type": "string",
                      "description": "Always the redaction sentinel `***`, never the stored secret.",
                      "maxLength": 3,
                      "pattern": "^\\*\\*\\*$",
                      "x-order": 7
                    },
                    "issuer": {
                      "type": "string",
                      "format": "uri",
                      "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
                      "maxLength": 2048,
                      "x-order": 8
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
                      "x-order": 9
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 10
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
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
          "IdentityProviders"
        ],
        "operationId": "updateIdentityProviderConnection",
        "summary": "Update an identity provider connection",
        "description": "Updates configuration details for an existing identity provider connection.",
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
            "name": "providerId",
            "in": "path",
            "description": "The identity provider the connection signs in with. An organization addresses a connection by its provider, not by `connectionId`.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Kind of identity provider.",
              "enum": [
                "github",
                "google",
                "oidc"
              ]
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
                "description": "The client-settable fields of a connection, sent to create one and to replace one.",
                "required": [
                  "provider",
                  "clientId",
                  "clientSecret"
                ],
                "properties": {
                  "provider": {
                    "x-order": 1,
                    "type": "string",
                    "description": "Kind of identity provider.",
                    "enum": [
                      "github",
                      "google",
                      "oidc"
                    ]
                  },
                  "clientId": {
                    "type": "string",
                    "description": "OAuth client ID issued by the identity provider.",
                    "minLength": 1,
                    "maxLength": 512,
                    "x-id-format": "external",
                    "x-go-name": "ClientID",
                    "x-order": 2
                  },
                  "clientSecret": {
                    "type": "string",
                    "description": "OAuth client secret. Write-only: responses carry `***` instead.",
                    "minLength": 1,
                    "maxLength": 2048,
                    "not": {
                      "enum": [
                        "***"
                      ]
                    },
                    "x-order": 3
                  },
                  "scopes": {
                    "type": "array",
                    "description": "OAuth scopes to request at sign-in.",
                    "maxItems": 100,
                    "items": {
                      "type": "string",
                      "description": "One OAuth scope.",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "x-order": 4
                  },
                  "issuer": {
                    "type": "string",
                    "format": "uri",
                    "description": "OpenID Connect issuer URL. Required when `provider` is `oidc`; the schema does not enforce this.",
                    "maxLength": 2048,
                    "x-order": 5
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
                  "title": "Identity Provider Connection Schema",
                  "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "connectionId",
                    "orgId",
                    "environmentId",
                    "provider",
                    "clientId",
                    "clientSecret"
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
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrgID",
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
                    "provider": {
                      "description": "Which identity provider the connection signs in with.",
                      "x-order": 4,
                      "type": "string",
                      "enum": [
                        "github",
                        "google",
                        "oidc"
                      ]
                    },
                    "scopes": {
                      "type": "array",
                      "description": "OAuth scopes requested at sign-in.",
                      "items": {
                        "type": "string",
                        "maxLength": 255
                      },
                      "x-order": 5
                    },
                    "clientId": {
                      "type": "string",
                      "description": "OAuth client ID issued by the identity provider.",
                      "maxLength": 512,
                      "x-id-format": "external",
                      "x-go-name": "ClientID",
                      "x-order": 6
                    },
                    "clientSecret": {
                      "type": "string",
                      "description": "Always the redaction sentinel `***`, never the stored secret.",
                      "maxLength": 3,
                      "pattern": "^\\*\\*\\*$",
                      "x-order": 7
                    },
                    "issuer": {
                      "type": "string",
                      "format": "uri",
                      "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
                      "maxLength": 2048,
                      "x-order": 8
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
                      "x-order": 9
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was created.",
                      "x-order": 10
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the connection was last updated.",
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
          "IdentityProviders"
        ],
        "operationId": "deleteIdentityProviderConnection",
        "summary": "Delete an identity provider connection",
        "description": "Deletes the identity provider connection identified by providerId.",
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
            "name": "providerId",
            "in": "path",
            "description": "The identity provider the connection signs in with. An organization addresses a connection by its provider, not by `connectionId`.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Kind of identity provider.",
              "enum": [
                "github",
                "google",
                "oidc"
              ]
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
      "providerId": {
        "name": "providerId",
        "in": "path",
        "description": "The identity provider the connection signs in with. An organization addresses a connection by its provider, not by `connectionId`.",
        "required": true,
        "schema": {
          "type": "string",
          "description": "Kind of identity provider.",
          "enum": [
            "github",
            "google",
            "oidc"
          ]
        }
      }
    },
    "requestBodies": {
      "identityProviderConnectionPayload": {
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "additionalProperties": false,
              "description": "The client-settable fields of a connection, sent to create one and to replace one.",
              "required": [
                "provider",
                "clientId",
                "clientSecret"
              ],
              "properties": {
                "provider": {
                  "x-order": 1,
                  "type": "string",
                  "description": "Kind of identity provider.",
                  "enum": [
                    "github",
                    "google",
                    "oidc"
                  ]
                },
                "clientId": {
                  "type": "string",
                  "description": "OAuth client ID issued by the identity provider.",
                  "minLength": 1,
                  "maxLength": 512,
                  "x-id-format": "external",
                  "x-go-name": "ClientID",
                  "x-order": 2
                },
                "clientSecret": {
                  "type": "string",
                  "description": "OAuth client secret. Write-only: responses carry `***` instead.",
                  "minLength": 1,
                  "maxLength": 2048,
                  "not": {
                    "enum": [
                      "***"
                    ]
                  },
                  "x-order": 3
                },
                "scopes": {
                  "type": "array",
                  "description": "OAuth scopes to request at sign-in.",
                  "maxItems": 100,
                  "items": {
                    "type": "string",
                    "description": "One OAuth scope.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "x-order": 4
                },
                "issuer": {
                  "type": "string",
                  "format": "uri",
                  "description": "OpenID Connect issuer URL. Required when `provider` is `oidc`; the schema does not enforce this.",
                  "maxLength": 2048,
                  "x-order": 5
                }
              }
            }
          }
        }
      }
    },
    "schemas": {
      "IdentityProviderConnection": {
        "title": "Identity Provider Connection Schema",
        "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "connectionId",
          "orgId",
          "environmentId",
          "provider",
          "clientId",
          "clientSecret"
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
          "orgId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrgID",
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
          "provider": {
            "description": "Which identity provider the connection signs in with.",
            "x-order": 4,
            "type": "string",
            "enum": [
              "github",
              "google",
              "oidc"
            ]
          },
          "scopes": {
            "type": "array",
            "description": "OAuth scopes requested at sign-in.",
            "items": {
              "type": "string",
              "maxLength": 255
            },
            "x-order": 5
          },
          "clientId": {
            "type": "string",
            "description": "OAuth client ID issued by the identity provider.",
            "maxLength": 512,
            "x-id-format": "external",
            "x-go-name": "ClientID",
            "x-order": 6
          },
          "clientSecret": {
            "type": "string",
            "description": "Always the redaction sentinel `***`, never the stored secret.",
            "maxLength": 3,
            "pattern": "^\\*\\*\\*$",
            "x-order": 7
          },
          "issuer": {
            "type": "string",
            "format": "uri",
            "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
            "maxLength": 2048,
            "x-order": 8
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
            "x-order": 9
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was created.",
            "x-order": 10
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the connection was last updated.",
            "x-order": 11
          }
        }
      },
      "IdentityProvidersEnvironment": {
        "type": "object",
        "additionalProperties": false,
        "description": "The organization's identity-providers environment as returned by the BYOC SSO routes.",
        "required": [
          "id",
          "name",
          "orgId"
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
          "name": {
            "description": "Name of the environment.",
            "type": "string",
            "maxLength": 100,
            "x-order": 2
          },
          "description": {
            "description": "Description of the environment.",
            "type": "string",
            "maxLength": 1000,
            "x-order": 3
          },
          "orgId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrgID",
            "x-order": 4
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
            "x-order": 5
          },
          "createdAt": {
            "description": "Time the environment was created.",
            "type": "string",
            "format": "date-time",
            "x-order": 6
          },
          "updatedAt": {
            "description": "Time the environment was last updated.",
            "type": "string",
            "format": "date-time",
            "x-order": 7
          }
        }
      },
      "IdentityProviderType": {
        "type": "string",
        "description": "Kind of identity provider.",
        "enum": [
          "github",
          "google",
          "oidc"
        ]
      },
      "IdentityProviderConnectionPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "The client-settable fields of a connection, sent to create one and to replace one.",
        "required": [
          "provider",
          "clientId",
          "clientSecret"
        ],
        "properties": {
          "provider": {
            "x-order": 1,
            "type": "string",
            "description": "Kind of identity provider.",
            "enum": [
              "github",
              "google",
              "oidc"
            ]
          },
          "clientId": {
            "type": "string",
            "description": "OAuth client ID issued by the identity provider.",
            "minLength": 1,
            "maxLength": 512,
            "x-id-format": "external",
            "x-go-name": "ClientID",
            "x-order": 2
          },
          "clientSecret": {
            "type": "string",
            "description": "OAuth client secret. Write-only: responses carry `***` instead.",
            "minLength": 1,
            "maxLength": 2048,
            "not": {
              "enum": [
                "***"
              ]
            },
            "x-order": 3
          },
          "scopes": {
            "type": "array",
            "description": "OAuth scopes to request at sign-in.",
            "maxItems": 100,
            "items": {
              "type": "string",
              "description": "One OAuth scope.",
              "minLength": 1,
              "maxLength": 255
            },
            "x-order": 4
          },
          "issuer": {
            "type": "string",
            "format": "uri",
            "description": "OpenID Connect issuer URL. Required when `provider` is `oidc`; the schema does not enforce this.",
            "maxLength": 2048,
            "x-order": 5
          }
        }
      },
      "IdentityProviderConnectionList": {
        "type": "object",
        "additionalProperties": false,
        "description": "The identity provider connections of one organization.",
        "required": [
          "connections"
        ],
        "properties": {
          "connections": {
            "type": "array",
            "description": "The connections.",
            "items": {
              "title": "Identity Provider Connection Schema",
              "description": "A sign-in connection to an organization's own identity provider (GitHub,\nGoogle or an OpenID Connect issuer), as the server returns it. It is stored\non the organization's identity-providers environment. The client secret is\nmasked: responses carry `***` in its place.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "connectionId",
                "orgId",
                "environmentId",
                "provider",
                "clientId",
                "clientSecret"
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
                "orgId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrgID",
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
                "provider": {
                  "description": "Which identity provider the connection signs in with.",
                  "x-order": 4,
                  "type": "string",
                  "enum": [
                    "github",
                    "google",
                    "oidc"
                  ]
                },
                "scopes": {
                  "type": "array",
                  "description": "OAuth scopes requested at sign-in.",
                  "items": {
                    "type": "string",
                    "maxLength": 255
                  },
                  "x-order": 5
                },
                "clientId": {
                  "type": "string",
                  "description": "OAuth client ID issued by the identity provider.",
                  "maxLength": 512,
                  "x-id-format": "external",
                  "x-go-name": "ClientID",
                  "x-order": 6
                },
                "clientSecret": {
                  "type": "string",
                  "description": "Always the redaction sentinel `***`, never the stored secret.",
                  "maxLength": 3,
                  "pattern": "^\\*\\*\\*$",
                  "x-order": 7
                },
                "issuer": {
                  "type": "string",
                  "format": "uri",
                  "description": "OpenID Connect issuer URL. Present when `provider` is `oidc`.",
                  "maxLength": 2048,
                  "x-order": 8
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
                  "x-order": 9
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the connection was created.",
                  "x-order": 10
                },
                "updatedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the connection was last updated.",
                  "x-order": 11
                }
              }
            }
          }
        }
      }
    }
  }
};

export default IdentityProviderSchema;
