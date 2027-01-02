/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const SubscriptionSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Subscription",
    "description": "API for managing subscriptions using various payment processors in a SaaS application.",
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
  "servers": [
    {
      "url": "http://localhost:8080",
      "description": "Local development server"
    }
  ],
  "tags": [
    {
      "name": "Subscriptions",
      "description": "Operations related to subscriptions"
    },
    {
      "name": "Plans",
      "description": "Operations related to plans"
    },
    {
      "name": "Payment Processors",
      "description": "Operations related to payment processors"
    }
  ],
  "paths": {
    "/api/entitlement/subscriptions": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "description": "Returns all subscriptions for the organization",
        "operationId": "getSubscriptions",
        "summary": "Read subscriptions",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize",
            "schema": {
              "type": "integer"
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
            "name": "status",
            "in": "query",
            "description": "Filter subscriptions by status",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "style": "form",
            "explode": true
          },
          {
            "name": "planId",
            "in": "query",
            "description": "Filter subscriptions by plan UUID. Repeat for multiple values.",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            },
            "style": "form",
            "explode": true
          }
        ],
        "responses": {
          "200": {
            "description": "Subscriptions response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of subscriptions.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "subscriptions"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      }
                    },
                    "subscriptions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Subscription",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Subscription entity schema.",
                        "required": [
                          "id",
                          "orgId",
                          "planId",
                          "billingId",
                          "status",
                          "quantity"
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            }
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            }
                          },
                          "planId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "PlanID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "plan_id",
                              "json": "planId"
                            }
                          },
                          "plan": {
                            "description": "Eager-loaded plan associated with this subscription.",
                            "x-go-type": "planv1beta3.Plan",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/plan",
                              "name": "planv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "belongs_to": "plans",
                              "fk_id": "PlanID",
                              "json": "plan,omitempty"
                            },
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "name",
                              "cadence",
                              "unit",
                              "pricePerUnit",
                              "minimumUnits",
                              "currency"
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
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id",
                                  "csv": "id"
                                }
                              },
                              "name": {
                                "description": "Display name of the plan.",
                                "x-go-type": "PlanName",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "json": "name",
                                  "csv": "name"
                                },
                                "type": "string",
                                "x-enum-casing-exempt": true,
                                "enum": [
                                  "Free",
                                  "Team Designer",
                                  "Team Operator",
                                  "Enterprise"
                                ]
                              },
                              "cadence": {
                                "description": "Billing cadence for the plan (monthly, annually, or none).",
                                "x-go-type": "PlanCadence",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "cadence",
                                  "json": "cadence",
                                  "csv": "cadence"
                                },
                                "type": "string",
                                "enum": [
                                  "none",
                                  "monthly",
                                  "annually"
                                ]
                              },
                              "unit": {
                                "description": "Unit of consumption this plan charges against (e.g. user).",
                                "x-go-type": "PlanUnit",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "unit",
                                  "json": "unit",
                                  "csv": "unit"
                                },
                                "type": "string",
                                "enum": [
                                  "user",
                                  "free"
                                ]
                              },
                              "minimumUnits": {
                                "type": "integer",
                                "description": "Minimum number of units required for the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "minimum_units",
                                  "json": "minimumUnits",
                                  "csv": "minimum_units"
                                },
                                "minimum": 0
                              },
                              "pricePerUnit": {
                                "type": "number",
                                "description": "Price per unit of the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "price_per_unit",
                                  "json": "pricePerUnit",
                                  "csv": "price_per_unit"
                                },
                                "minimum": 0
                              },
                              "currency": {
                                "description": "Currency in which the plan is priced.",
                                "x-go-type": "Currency",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "currency",
                                  "json": "currency",
                                  "csv": "currency"
                                },
                                "type": "string",
                                "enum": [
                                  "usd"
                                ]
                              }
                            }
                          },
                          "quantity": {
                            "type": "integer",
                            "description": "Number of units subscribed (eg number of users).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "quantity",
                              "json": "quantity"
                            },
                            "minimum": 0
                          },
                          "startDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription period started.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "start_date",
                              "json": "startDate"
                            }
                          },
                          "endDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the current subscription period ends.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "end_date",
                              "json": "endDate"
                            }
                          },
                          "status": {
                            "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                            "x-go-type": "SubscriptionStatus",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status",
                              "json": "status"
                            },
                            "type": "string",
                            "enum": [
                              "incomplete",
                              "incomplete_expired",
                              "trialing",
                              "active",
                              "past_due",
                              "canceled",
                              "unpaid"
                            ],
                            "x-enumDescriptions": {
                              "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                              "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                              "trialing": "The subscription is currently in a trial period before the first payment is due.",
                              "active": "The subscription is active, and billing is functioning normally.",
                              "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                              "canceled": "The subscription has been canceled and will no longer generate invoices.",
                              "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription was created.",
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
                            "description": "Timestamp when the subscription was last updated.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "billingId": {
                            "type": "string",
                            "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                            "x-id-format": "external",
                            "x-go-name": "BillingID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "billing_id",
                              "json": "billingId"
                            },
                            "maxLength": 500,
                            "pattern": "^[A-Za-z0-9_\\-]+$"
                          }
                        }
                      },
                      "description": "Subscriptions returned on the current page."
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
          "Subscriptions"
        ],
        "operationId": "upsertSubscription",
        "summary": "Update an existing subscription",
        "description": "Updates the subscription named by `id` in the request body. Despite the historical \"upsert\" name, this route does not create: a body carrying no `id` is refused with 400. Subscriptions are minted from the payment processor's own response, either by the checkout flow (`POST /api/entitlement/subscriptions/create`) or by the payment-processor webhook, and neither of those reaches this route.\n\nTwo independent authorization gates guard this route and they answer differently. The route's own middleware runs first. It authorizes against the organization named by the route's `orgId` path parameter when the route has one, and otherwise against whichever organization the caller currently has *selected* - and this route has no `orgId` parameter, so here it is the selected one. A caller who is not a provider admin, an Organization Admin or an Organization Owner of that organization is refused with 403 before the body is read at all. The handler then re-checks against the *stored* subscription's own organization, which need not be the selected one: the caller must be a provider admin, or an Organization Admin or Organization Owner of that organization, and a caller who is not receives 404 - the same answer an absent subscription gives, and deliberately indistinguishable from it, so that the route cannot be used to discover which subscription IDs exist.\n\nThe fields the payment processor and the webhook own are pinned to the stored row before the write, and any client-supplied value for them is ignored rather than honoured: `orgId`, `billingId`, `status`, `startDate` and `endDate`. The writable surface is `planId` and `quantity`, and the write replaces both - a body that omits one stores that field's zero value rather than preserving the stored one, so send both on every call.\n\nThe 200 body is a `SubscriptionPage` carrying the single updated subscription (`page` 0, `pageSize` 1, `totalCount` 1), not a bare subscription object.",
        "security": [
          {
            "jwt": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Body of an update to an existing subscription (`POST /api/entitlement/subscriptions`).\n\nThis is an update payload, never a create payload: `id` names the subscription to update and the server refuses a body without one. It is also a full replacement of the writable surface rather than a partial merge, which is why `planId` and `quantity` are both required - omitting either stores its zero value.\n\nThe fields the payment processor and the webhook own - `orgId`, `billingId`, `status`, `startDate` and `endDate` - are deliberately absent: the server pins each of them to the stored row and ignores any value supplied for them.",
                "required": [
                  "planId",
                  "quantity"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "planId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "PlanID"
                  },
                  "quantity": {
                    "type": "integer",
                    "description": "Number of units subscribed (eg number of users).",
                    "minimum": 0
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Subscription updated",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of subscriptions.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "subscriptions"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      }
                    },
                    "subscriptions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Subscription",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Subscription entity schema.",
                        "required": [
                          "id",
                          "orgId",
                          "planId",
                          "billingId",
                          "status",
                          "quantity"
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            }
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            }
                          },
                          "planId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "PlanID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "plan_id",
                              "json": "planId"
                            }
                          },
                          "plan": {
                            "description": "Eager-loaded plan associated with this subscription.",
                            "x-go-type": "planv1beta3.Plan",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/plan",
                              "name": "planv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "belongs_to": "plans",
                              "fk_id": "PlanID",
                              "json": "plan,omitempty"
                            },
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "name",
                              "cadence",
                              "unit",
                              "pricePerUnit",
                              "minimumUnits",
                              "currency"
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
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id",
                                  "csv": "id"
                                }
                              },
                              "name": {
                                "description": "Display name of the plan.",
                                "x-go-type": "PlanName",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "json": "name",
                                  "csv": "name"
                                },
                                "type": "string",
                                "x-enum-casing-exempt": true,
                                "enum": [
                                  "Free",
                                  "Team Designer",
                                  "Team Operator",
                                  "Enterprise"
                                ]
                              },
                              "cadence": {
                                "description": "Billing cadence for the plan (monthly, annually, or none).",
                                "x-go-type": "PlanCadence",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "cadence",
                                  "json": "cadence",
                                  "csv": "cadence"
                                },
                                "type": "string",
                                "enum": [
                                  "none",
                                  "monthly",
                                  "annually"
                                ]
                              },
                              "unit": {
                                "description": "Unit of consumption this plan charges against (e.g. user).",
                                "x-go-type": "PlanUnit",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "unit",
                                  "json": "unit",
                                  "csv": "unit"
                                },
                                "type": "string",
                                "enum": [
                                  "user",
                                  "free"
                                ]
                              },
                              "minimumUnits": {
                                "type": "integer",
                                "description": "Minimum number of units required for the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "minimum_units",
                                  "json": "minimumUnits",
                                  "csv": "minimum_units"
                                },
                                "minimum": 0
                              },
                              "pricePerUnit": {
                                "type": "number",
                                "description": "Price per unit of the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "price_per_unit",
                                  "json": "pricePerUnit",
                                  "csv": "price_per_unit"
                                },
                                "minimum": 0
                              },
                              "currency": {
                                "description": "Currency in which the plan is priced.",
                                "x-go-type": "Currency",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "currency",
                                  "json": "currency",
                                  "csv": "currency"
                                },
                                "type": "string",
                                "enum": [
                                  "usd"
                                ]
                              }
                            }
                          },
                          "quantity": {
                            "type": "integer",
                            "description": "Number of units subscribed (eg number of users).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "quantity",
                              "json": "quantity"
                            },
                            "minimum": 0
                          },
                          "startDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription period started.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "start_date",
                              "json": "startDate"
                            }
                          },
                          "endDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the current subscription period ends.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "end_date",
                              "json": "endDate"
                            }
                          },
                          "status": {
                            "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                            "x-go-type": "SubscriptionStatus",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status",
                              "json": "status"
                            },
                            "type": "string",
                            "enum": [
                              "incomplete",
                              "incomplete_expired",
                              "trialing",
                              "active",
                              "past_due",
                              "canceled",
                              "unpaid"
                            ],
                            "x-enumDescriptions": {
                              "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                              "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                              "trialing": "The subscription is currently in a trial period before the first payment is due.",
                              "active": "The subscription is active, and billing is functioning normally.",
                              "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                              "canceled": "The subscription has been canceled and will no longer generate invoices.",
                              "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription was created.",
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
                            "description": "Timestamp when the subscription was last updated.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "billingId": {
                            "type": "string",
                            "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                            "x-id-format": "external",
                            "x-go-name": "BillingID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "billing_id",
                              "json": "billingId"
                            },
                            "maxLength": 500,
                            "pattern": "^[A-Za-z0-9_\\-]+$"
                          }
                        }
                      },
                      "description": "Subscriptions returned on the current page."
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
      }
    },
    "/api/entitlement/subscriptions/{subscriptionId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "operationId": "getSubscriptionById",
        "summary": "Read a single subscription",
        "description": "Returns the subscription named by `subscriptionId`.\n\nAuthorization is evaluated against the subscription's own organization, the same bar the org-scoped list route (`GET /api/entitlement/subscriptions`) enforces over the same data: the caller must be a provider admin, or an Organization Admin or Organization Owner of that organization. A caller who is not receives 404, deliberately indistinguishable from an absent subscription, so that the route cannot be used to enumerate subscription IDs.\n\nUnlike the update route, this one is registered without any organization-scoped middleware, so it never answers 403: every authorization denial, whether \"not yours\" or \"not there\", is that same 404. A malformed request still answers 400 and an unauthenticated one 401, as below.\n\nA `subscriptionId` that is not a UUID is refused with 400, and an unauthenticated caller with 401.\n\nThe 200 body is a `SubscriptionPage` carrying the single subscription (`page` 0, `pageSize` 1, `totalCount` 1), not a bare subscription object.",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
          {
            "name": "subscriptionId",
            "in": "path",
            "required": true,
            "description": "Subscription ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Subscription response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of subscriptions.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "subscriptions"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      }
                    },
                    "subscriptions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Subscription",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Subscription entity schema.",
                        "required": [
                          "id",
                          "orgId",
                          "planId",
                          "billingId",
                          "status",
                          "quantity"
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            }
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            }
                          },
                          "planId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "PlanID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "plan_id",
                              "json": "planId"
                            }
                          },
                          "plan": {
                            "description": "Eager-loaded plan associated with this subscription.",
                            "x-go-type": "planv1beta3.Plan",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/plan",
                              "name": "planv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "belongs_to": "plans",
                              "fk_id": "PlanID",
                              "json": "plan,omitempty"
                            },
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "name",
                              "cadence",
                              "unit",
                              "pricePerUnit",
                              "minimumUnits",
                              "currency"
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
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id",
                                  "csv": "id"
                                }
                              },
                              "name": {
                                "description": "Display name of the plan.",
                                "x-go-type": "PlanName",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "json": "name",
                                  "csv": "name"
                                },
                                "type": "string",
                                "x-enum-casing-exempt": true,
                                "enum": [
                                  "Free",
                                  "Team Designer",
                                  "Team Operator",
                                  "Enterprise"
                                ]
                              },
                              "cadence": {
                                "description": "Billing cadence for the plan (monthly, annually, or none).",
                                "x-go-type": "PlanCadence",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "cadence",
                                  "json": "cadence",
                                  "csv": "cadence"
                                },
                                "type": "string",
                                "enum": [
                                  "none",
                                  "monthly",
                                  "annually"
                                ]
                              },
                              "unit": {
                                "description": "Unit of consumption this plan charges against (e.g. user).",
                                "x-go-type": "PlanUnit",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "unit",
                                  "json": "unit",
                                  "csv": "unit"
                                },
                                "type": "string",
                                "enum": [
                                  "user",
                                  "free"
                                ]
                              },
                              "minimumUnits": {
                                "type": "integer",
                                "description": "Minimum number of units required for the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "minimum_units",
                                  "json": "minimumUnits",
                                  "csv": "minimum_units"
                                },
                                "minimum": 0
                              },
                              "pricePerUnit": {
                                "type": "number",
                                "description": "Price per unit of the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "price_per_unit",
                                  "json": "pricePerUnit",
                                  "csv": "price_per_unit"
                                },
                                "minimum": 0
                              },
                              "currency": {
                                "description": "Currency in which the plan is priced.",
                                "x-go-type": "Currency",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "currency",
                                  "json": "currency",
                                  "csv": "currency"
                                },
                                "type": "string",
                                "enum": [
                                  "usd"
                                ]
                              }
                            }
                          },
                          "quantity": {
                            "type": "integer",
                            "description": "Number of units subscribed (eg number of users).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "quantity",
                              "json": "quantity"
                            },
                            "minimum": 0
                          },
                          "startDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription period started.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "start_date",
                              "json": "startDate"
                            }
                          },
                          "endDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the current subscription period ends.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "end_date",
                              "json": "endDate"
                            }
                          },
                          "status": {
                            "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                            "x-go-type": "SubscriptionStatus",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status",
                              "json": "status"
                            },
                            "type": "string",
                            "enum": [
                              "incomplete",
                              "incomplete_expired",
                              "trialing",
                              "active",
                              "past_due",
                              "canceled",
                              "unpaid"
                            ],
                            "x-enumDescriptions": {
                              "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                              "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                              "trialing": "The subscription is currently in a trial period before the first payment is due.",
                              "active": "The subscription is active, and billing is functioning normally.",
                              "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                              "canceled": "The subscription has been canceled and will no longer generate invoices.",
                              "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription was created.",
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
                            "description": "Timestamp when the subscription was last updated.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "billingId": {
                            "type": "string",
                            "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                            "x-id-format": "external",
                            "x-go-name": "BillingID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "billing_id",
                              "json": "billingId"
                            },
                            "maxLength": 500,
                            "pattern": "^[A-Za-z0-9_\\-]+$"
                          }
                        }
                      },
                      "description": "Subscriptions returned on the current page."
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
      }
    },
    "/api/entitlement/subscriptions/{subscriptionId}/cancel": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "operationId": "cancelSubscription",
        "summary": "Cancel an existing subscription. The subscription will remain active until the end of the billing period and then it will be canceled.",
        "description": "Cancels an active subscription at the end of the current billing period.",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
          {
            "name": "subscriptionId",
            "in": "path",
            "required": true,
            "description": "Subscription ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Subscription cancellation scheduled",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of subscriptions.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "subscriptions"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      }
                    },
                    "subscriptions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Subscription",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Subscription entity schema.",
                        "required": [
                          "id",
                          "orgId",
                          "planId",
                          "billingId",
                          "status",
                          "quantity"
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            }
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            }
                          },
                          "planId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "PlanID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "plan_id",
                              "json": "planId"
                            }
                          },
                          "plan": {
                            "description": "Eager-loaded plan associated with this subscription.",
                            "x-go-type": "planv1beta3.Plan",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/plan",
                              "name": "planv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "belongs_to": "plans",
                              "fk_id": "PlanID",
                              "json": "plan,omitempty"
                            },
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "name",
                              "cadence",
                              "unit",
                              "pricePerUnit",
                              "minimumUnits",
                              "currency"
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
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id",
                                  "csv": "id"
                                }
                              },
                              "name": {
                                "description": "Display name of the plan.",
                                "x-go-type": "PlanName",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "json": "name",
                                  "csv": "name"
                                },
                                "type": "string",
                                "x-enum-casing-exempt": true,
                                "enum": [
                                  "Free",
                                  "Team Designer",
                                  "Team Operator",
                                  "Enterprise"
                                ]
                              },
                              "cadence": {
                                "description": "Billing cadence for the plan (monthly, annually, or none).",
                                "x-go-type": "PlanCadence",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "cadence",
                                  "json": "cadence",
                                  "csv": "cadence"
                                },
                                "type": "string",
                                "enum": [
                                  "none",
                                  "monthly",
                                  "annually"
                                ]
                              },
                              "unit": {
                                "description": "Unit of consumption this plan charges against (e.g. user).",
                                "x-go-type": "PlanUnit",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "unit",
                                  "json": "unit",
                                  "csv": "unit"
                                },
                                "type": "string",
                                "enum": [
                                  "user",
                                  "free"
                                ]
                              },
                              "minimumUnits": {
                                "type": "integer",
                                "description": "Minimum number of units required for the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "minimum_units",
                                  "json": "minimumUnits",
                                  "csv": "minimum_units"
                                },
                                "minimum": 0
                              },
                              "pricePerUnit": {
                                "type": "number",
                                "description": "Price per unit of the plan.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "price_per_unit",
                                  "json": "pricePerUnit",
                                  "csv": "price_per_unit"
                                },
                                "minimum": 0
                              },
                              "currency": {
                                "description": "Currency in which the plan is priced.",
                                "x-go-type": "Currency",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "currency",
                                  "json": "currency",
                                  "csv": "currency"
                                },
                                "type": "string",
                                "enum": [
                                  "usd"
                                ]
                              }
                            }
                          },
                          "quantity": {
                            "type": "integer",
                            "description": "Number of units subscribed (eg number of users).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "quantity",
                              "json": "quantity"
                            },
                            "minimum": 0
                          },
                          "startDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription period started.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "start_date",
                              "json": "startDate"
                            }
                          },
                          "endDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the current subscription period ends.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "end_date",
                              "json": "endDate"
                            }
                          },
                          "status": {
                            "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                            "x-go-type": "SubscriptionStatus",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status",
                              "json": "status"
                            },
                            "type": "string",
                            "enum": [
                              "incomplete",
                              "incomplete_expired",
                              "trialing",
                              "active",
                              "past_due",
                              "canceled",
                              "unpaid"
                            ],
                            "x-enumDescriptions": {
                              "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                              "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                              "trialing": "The subscription is currently in a trial period before the first payment is due.",
                              "active": "The subscription is active, and billing is functioning normally.",
                              "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                              "canceled": "The subscription has been canceled and will no longer generate invoices.",
                              "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the subscription was created.",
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
                            "description": "Timestamp when the subscription was last updated.",
                            "x-go-type": "time.Time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "billingId": {
                            "type": "string",
                            "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                            "x-id-format": "external",
                            "x-go-name": "BillingID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "billing_id",
                              "json": "billingId"
                            },
                            "maxLength": 500,
                            "pattern": "^[A-Za-z0-9_\\-]+$"
                          }
                        }
                      },
                      "description": "Subscriptions returned on the current page."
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
      }
    },
    "/api/entitlement/subscriptions/create": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "operationId": "createSubscription",
        "summary": "Create a new subscription for an organization",
        "description": "Creates a new billing subscription for an organization with the selected plan and quantity.",
        "security": [
          {
            "jwt": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating a new subscription through a payment processor.",
                "properties": {
                  "orgId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "planId": {
                    "type": "string",
                    "description": "Price ID from the payment processor.",
                    "x-id-format": "external",
                    "maxLength": 500,
                    "pattern": "^[A-Za-z0-9_\\-]+$"
                  },
                  "couponId": {
                    "type": "string",
                    "description": "Coupon ID to apply.",
                    "x-id-format": "external",
                    "maxLength": 500,
                    "pattern": "^[A-Za-z0-9_\\-]+$"
                  },
                  "userCount": {
                    "type": "integer",
                    "description": "Number of users in the organization.",
                    "minimum": 0
                  },
                  "email": {
                    "type": "string",
                    "format": "email",
                    "description": "Email of the customer.",
                    "maxLength": 500
                  },
                  "paymentProcessor": {
                    "description": "Payment processor used to complete the subscription checkout.",
                    "type": "string",
                    "enum": [
                      "stripe",
                      "paypal",
                      "braintree"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "A new subscription has been created",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Response body returned after a subscription is created.",
                  "properties": {
                    "subscriptionId": {
                      "type": "string",
                      "description": "ID of the associated subscription in the payment processor.",
                      "x-id-format": "external",
                      "maxLength": 500,
                      "pattern": "^[A-Za-z0-9_\\-]+$"
                    },
                    "clientSecret": {
                      "type": "string",
                      "description": "Client secret returned by the payment processor for the subscription checkout flow.",
                      "maxLength": 500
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
    "/api/entitlement/subscriptions/{subscriptionId}/upgrade": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "operationId": "upgradeSubscription",
        "summary": "Upgrade or downgrade an existing subscription by changing one of the plans in the subscription",
        "description": "Upgrades or downgrades an existing subscription to a different plan.",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
          {
            "name": "subscriptionId",
            "in": "path",
            "required": true,
            "description": "Subscription ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for upgrading or downgrading a subscription by changing one of its plans.",
                "properties": {
                  "oldPlanId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "newPlanId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Subscription upgraded",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Subscription entity schema.",
                  "required": [
                    "id",
                    "orgId",
                    "planId",
                    "billingId",
                    "status",
                    "quantity"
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      }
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      }
                    },
                    "planId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "PlanID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "plan_id",
                        "json": "planId"
                      }
                    },
                    "plan": {
                      "description": "Eager-loaded plan associated with this subscription.",
                      "x-go-type": "planv1beta3.Plan",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/plan",
                        "name": "planv1beta3"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "belongs_to": "plans",
                        "fk_id": "PlanID",
                        "json": "plan,omitempty"
                      },
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "name",
                        "cadence",
                        "unit",
                        "pricePerUnit",
                        "minimumUnits",
                        "currency"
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
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id",
                            "csv": "id"
                          }
                        },
                        "name": {
                          "description": "Display name of the plan.",
                          "x-go-type": "PlanName",
                          "x-oapi-codegen-extra-tags": {
                            "db": "name",
                            "json": "name",
                            "csv": "name"
                          },
                          "type": "string",
                          "x-enum-casing-exempt": true,
                          "enum": [
                            "Free",
                            "Team Designer",
                            "Team Operator",
                            "Enterprise"
                          ]
                        },
                        "cadence": {
                          "description": "Billing cadence for the plan (monthly, annually, or none).",
                          "x-go-type": "PlanCadence",
                          "x-oapi-codegen-extra-tags": {
                            "db": "cadence",
                            "json": "cadence",
                            "csv": "cadence"
                          },
                          "type": "string",
                          "enum": [
                            "none",
                            "monthly",
                            "annually"
                          ]
                        },
                        "unit": {
                          "description": "Unit of consumption this plan charges against (e.g. user).",
                          "x-go-type": "PlanUnit",
                          "x-oapi-codegen-extra-tags": {
                            "db": "unit",
                            "json": "unit",
                            "csv": "unit"
                          },
                          "type": "string",
                          "enum": [
                            "user",
                            "free"
                          ]
                        },
                        "minimumUnits": {
                          "type": "integer",
                          "description": "Minimum number of units required for the plan.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "minimum_units",
                            "json": "minimumUnits",
                            "csv": "minimum_units"
                          },
                          "minimum": 0
                        },
                        "pricePerUnit": {
                          "type": "number",
                          "description": "Price per unit of the plan.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "price_per_unit",
                            "json": "pricePerUnit",
                            "csv": "price_per_unit"
                          },
                          "minimum": 0
                        },
                        "currency": {
                          "description": "Currency in which the plan is priced.",
                          "x-go-type": "Currency",
                          "x-oapi-codegen-extra-tags": {
                            "db": "currency",
                            "json": "currency",
                            "csv": "currency"
                          },
                          "type": "string",
                          "enum": [
                            "usd"
                          ]
                        }
                      }
                    },
                    "quantity": {
                      "type": "integer",
                      "description": "Number of units subscribed (eg number of users).",
                      "x-oapi-codegen-extra-tags": {
                        "db": "quantity",
                        "json": "quantity"
                      },
                      "minimum": 0
                    },
                    "startDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the subscription period started.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "start_date",
                        "json": "startDate"
                      }
                    },
                    "endDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the current subscription period ends.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "end_date",
                        "json": "endDate"
                      }
                    },
                    "status": {
                      "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                      "x-go-type": "SubscriptionStatus",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status",
                        "json": "status"
                      },
                      "type": "string",
                      "enum": [
                        "incomplete",
                        "incomplete_expired",
                        "trialing",
                        "active",
                        "past_due",
                        "canceled",
                        "unpaid"
                      ],
                      "x-enumDescriptions": {
                        "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                        "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                        "trialing": "The subscription is currently in a trial period before the first payment is due.",
                        "active": "The subscription is active, and billing is functioning normally.",
                        "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                        "canceled": "The subscription has been canceled and will no longer generate invoices.",
                        "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the subscription was created.",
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
                      "description": "Timestamp when the subscription was last updated.",
                      "x-go-type": "time.Time",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      }
                    },
                    "deletedAt": {
                      "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "sql.NullTime",
                      "x-go-type-import": {
                        "path": "database/sql"
                      },
                      "x-go-type-skip-optional-pointer": true
                    },
                    "billingId": {
                      "type": "string",
                      "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                      "x-id-format": "external",
                      "x-go-name": "BillingID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "billing_id",
                        "json": "billingId"
                      },
                      "maxLength": 500,
                      "pattern": "^[A-Za-z0-9_\\-]+$"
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
      }
    },
    "/api/entitlement/subscriptions/{subscriptionId}/upgrade-preview": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Subscriptions"
        ],
        "operationId": "previewSubscriptionUpgrade",
        "summary": "Preview the invoice for upgrading or downgrading an existing subscription by changing one of the plans in the subscription",
        "description": "Returns an invoice preview for a proposed subscription plan upgrade or downgrade.",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
          {
            "name": "subscriptionId",
            "in": "path",
            "required": true,
            "description": "Subscription ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for upgrading or downgrading a subscription by changing one of its plans.",
                "properties": {
                  "oldPlanId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "newPlanId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Preview of the upgraded subscription invoice",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object"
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
      }
    },
    "/api/entitlement/subscriptions/webhooks": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Payment Processors"
        ],
        "operationId": "handleSubscriptionWebhook",
        "summary": "Handle webhook events from payment processors",
        "description": "Processes incoming webhook notifications from payment processors for subscription lifecycle events.",
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for webhook events from payment processors."
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Webhook processed"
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
            "description": "Expired JWT token used or insufficient privilege",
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
      "401": {
        "description": "Expired JWT token used or insufficient privilege",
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
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "parameters": {
      "subscriptionId": {
        "name": "subscriptionId",
        "in": "path",
        "required": true,
        "description": "Subscription ID",
        "schema": {
          "type": "string",
          "format": "uuid"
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
      "pagesize": {
        "name": "pagesize",
        "in": "query",
        "description": "Get responses by pagesize",
        "schema": {
          "type": "integer"
        }
      },
      "pagesizeWithAll": {
        "name": "pagesize",
        "in": "query",
        "description": "Get responses by pagesize (pass all to get all responses)",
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
      }
    },
    "schemas": {
      "PaymentProcessor": {
        "type": "string",
        "description": "Payment processor used to charge the subscription.",
        "enum": [
          "stripe",
          "paypal",
          "braintree"
        ]
      },
      "CreateSubscriptionRequest": {
        "type": "object",
        "description": "Payload for creating a new subscription through a payment processor.",
        "properties": {
          "orgId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "planId": {
            "type": "string",
            "description": "Price ID from the payment processor.",
            "x-id-format": "external",
            "maxLength": 500,
            "pattern": "^[A-Za-z0-9_\\-]+$"
          },
          "couponId": {
            "type": "string",
            "description": "Coupon ID to apply.",
            "x-id-format": "external",
            "maxLength": 500,
            "pattern": "^[A-Za-z0-9_\\-]+$"
          },
          "userCount": {
            "type": "integer",
            "description": "Number of users in the organization.",
            "minimum": 0
          },
          "email": {
            "type": "string",
            "format": "email",
            "description": "Email of the customer.",
            "maxLength": 500
          },
          "paymentProcessor": {
            "description": "Payment processor used to complete the subscription checkout.",
            "type": "string",
            "enum": [
              "stripe",
              "paypal",
              "braintree"
            ]
          }
        }
      },
      "SubscriptionUpdatePayload": {
        "type": "object",
        "description": "Body of an update to an existing subscription (`POST /api/entitlement/subscriptions`).\n\nThis is an update payload, never a create payload: `id` names the subscription to update and the server refuses a body without one. It is also a full replacement of the writable surface rather than a partial merge, which is why `planId` and `quantity` are both required - omitting either stores its zero value.\n\nThe fields the payment processor and the webhook own - `orgId`, `billingId`, `status`, `startDate` and `endDate` - are deliberately absent: the server pins each of them to the stored row and ignores any value supplied for them.",
        "required": [
          "planId",
          "quantity"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "planId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "PlanID"
          },
          "quantity": {
            "type": "integer",
            "description": "Number of units subscribed (eg number of users).",
            "minimum": 0
          }
        }
      },
      "UpgradeSubscriptionRequest": {
        "type": "object",
        "description": "Payload for upgrading or downgrading a subscription by changing one of its plans.",
        "properties": {
          "oldPlanId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "newPlanId": {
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
      "CreateSubscriptionResponse": {
        "type": "object",
        "description": "Response body returned after a subscription is created.",
        "properties": {
          "subscriptionId": {
            "type": "string",
            "description": "ID of the associated subscription in the payment processor.",
            "x-id-format": "external",
            "maxLength": 500,
            "pattern": "^[A-Za-z0-9_\\-]+$"
          },
          "clientSecret": {
            "type": "string",
            "description": "Client secret returned by the payment processor for the subscription checkout flow.",
            "maxLength": 500
          }
        }
      },
      "UpdateUsersRequest": {
        "type": "object",
        "description": "Payload for synchronizing the current user count with the payment processor.",
        "properties": {
          "paymentProcessor": {
            "description": "Payment processor currently billing the subscription.",
            "type": "string",
            "enum": [
              "stripe",
              "paypal",
              "braintree"
            ]
          }
        }
      },
      "CancelSubscriptionRequest": {
        "type": "object",
        "description": "Payload for cancelling a subscription in an external processor.",
        "properties": {
          "subscriptionId": {
            "type": "string",
            "description": "Subscription ID from the payment processor.",
            "x-id-format": "external",
            "maxLength": 500,
            "pattern": "^[A-Za-z0-9_\\-]+$"
          },
          "paymentProcessor": {
            "description": "Payment processor currently billing the subscription.",
            "type": "string",
            "enum": [
              "stripe",
              "paypal",
              "braintree"
            ]
          }
        }
      },
      "WebhookEvent": {
        "type": "object",
        "description": "Payload for webhook events from payment processors."
      },
      "SubscriptionPage": {
        "type": "object",
        "description": "Paginated list of subscriptions.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "subscriptions"
        ],
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0,
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page.",
            "minimum": 1,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            }
          },
          "subscriptions": {
            "type": "array",
            "items": {
              "x-go-type": "Subscription",
              "type": "object",
              "additionalProperties": false,
              "description": "Subscription entity schema.",
              "required": [
                "id",
                "orgId",
                "planId",
                "billingId",
                "status",
                "quantity"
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
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  }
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
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_id",
                    "json": "orgId"
                  }
                },
                "planId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "PlanID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "plan_id",
                    "json": "planId"
                  }
                },
                "plan": {
                  "description": "Eager-loaded plan associated with this subscription.",
                  "x-go-type": "planv1beta3.Plan",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/plan",
                    "name": "planv1beta3"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "belongs_to": "plans",
                    "fk_id": "PlanID",
                    "json": "plan,omitempty"
                  },
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "name",
                    "cadence",
                    "unit",
                    "pricePerUnit",
                    "minimumUnits",
                    "currency"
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id",
                        "csv": "id"
                      }
                    },
                    "name": {
                      "description": "Display name of the plan.",
                      "x-go-type": "PlanName",
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name",
                        "csv": "name"
                      },
                      "type": "string",
                      "x-enum-casing-exempt": true,
                      "enum": [
                        "Free",
                        "Team Designer",
                        "Team Operator",
                        "Enterprise"
                      ]
                    },
                    "cadence": {
                      "description": "Billing cadence for the plan (monthly, annually, or none).",
                      "x-go-type": "PlanCadence",
                      "x-oapi-codegen-extra-tags": {
                        "db": "cadence",
                        "json": "cadence",
                        "csv": "cadence"
                      },
                      "type": "string",
                      "enum": [
                        "none",
                        "monthly",
                        "annually"
                      ]
                    },
                    "unit": {
                      "description": "Unit of consumption this plan charges against (e.g. user).",
                      "x-go-type": "PlanUnit",
                      "x-oapi-codegen-extra-tags": {
                        "db": "unit",
                        "json": "unit",
                        "csv": "unit"
                      },
                      "type": "string",
                      "enum": [
                        "user",
                        "free"
                      ]
                    },
                    "minimumUnits": {
                      "type": "integer",
                      "description": "Minimum number of units required for the plan.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "minimum_units",
                        "json": "minimumUnits",
                        "csv": "minimum_units"
                      },
                      "minimum": 0
                    },
                    "pricePerUnit": {
                      "type": "number",
                      "description": "Price per unit of the plan.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "price_per_unit",
                        "json": "pricePerUnit",
                        "csv": "price_per_unit"
                      },
                      "minimum": 0
                    },
                    "currency": {
                      "description": "Currency in which the plan is priced.",
                      "x-go-type": "Currency",
                      "x-oapi-codegen-extra-tags": {
                        "db": "currency",
                        "json": "currency",
                        "csv": "currency"
                      },
                      "type": "string",
                      "enum": [
                        "usd"
                      ]
                    }
                  }
                },
                "quantity": {
                  "type": "integer",
                  "description": "Number of units subscribed (eg number of users).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "quantity",
                    "json": "quantity"
                  },
                  "minimum": 0
                },
                "startDate": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the subscription period started.",
                  "x-go-type": "time.Time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "start_date",
                    "json": "startDate"
                  }
                },
                "endDate": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the current subscription period ends.",
                  "x-go-type": "time.Time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "end_date",
                    "json": "endDate"
                  }
                },
                "status": {
                  "description": "Current status of the subscription (e.g. active, past_due, canceled).",
                  "x-go-type": "SubscriptionStatus",
                  "x-oapi-codegen-extra-tags": {
                    "db": "status",
                    "json": "status"
                  },
                  "type": "string",
                  "enum": [
                    "incomplete",
                    "incomplete_expired",
                    "trialing",
                    "active",
                    "past_due",
                    "canceled",
                    "unpaid"
                  ],
                  "x-enumDescriptions": {
                    "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
                    "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
                    "trialing": "The subscription is currently in a trial period before the first payment is due.",
                    "active": "The subscription is active, and billing is functioning normally.",
                    "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
                    "canceled": "The subscription has been canceled and will no longer generate invoices.",
                    "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
                  }
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the subscription was created.",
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
                  "description": "Timestamp when the subscription was last updated.",
                  "x-go-type": "time.Time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt"
                  }
                },
                "deletedAt": {
                  "description": "Timestamp when the subscription was soft-deleted, if applicable.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "sql.NullTime",
                  "x-go-type-import": {
                    "path": "database/sql"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "billingId": {
                  "type": "string",
                  "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
                  "x-id-format": "external",
                  "x-go-name": "BillingID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "billing_id",
                    "json": "billingId"
                  },
                  "maxLength": 500,
                  "pattern": "^[A-Za-z0-9_\\-]+$"
                }
              }
            },
            "description": "Subscriptions returned on the current page."
          }
        }
      },
      "Subscription": {
        "type": "object",
        "additionalProperties": false,
        "description": "Subscription entity schema.",
        "required": [
          "id",
          "orgId",
          "planId",
          "billingId",
          "status",
          "quantity"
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
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            }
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
            "x-oapi-codegen-extra-tags": {
              "db": "org_id",
              "json": "orgId"
            }
          },
          "planId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "PlanID",
            "x-oapi-codegen-extra-tags": {
              "db": "plan_id",
              "json": "planId"
            }
          },
          "plan": {
            "description": "Eager-loaded plan associated with this subscription.",
            "x-go-type": "planv1beta3.Plan",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/plan",
              "name": "planv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "belongs_to": "plans",
              "fk_id": "PlanID",
              "json": "plan,omitempty"
            },
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "name",
              "cadence",
              "unit",
              "pricePerUnit",
              "minimumUnits",
              "currency"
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
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "json": "id",
                  "csv": "id"
                }
              },
              "name": {
                "description": "Display name of the plan.",
                "x-go-type": "PlanName",
                "x-oapi-codegen-extra-tags": {
                  "db": "name",
                  "json": "name",
                  "csv": "name"
                },
                "type": "string",
                "x-enum-casing-exempt": true,
                "enum": [
                  "Free",
                  "Team Designer",
                  "Team Operator",
                  "Enterprise"
                ]
              },
              "cadence": {
                "description": "Billing cadence for the plan (monthly, annually, or none).",
                "x-go-type": "PlanCadence",
                "x-oapi-codegen-extra-tags": {
                  "db": "cadence",
                  "json": "cadence",
                  "csv": "cadence"
                },
                "type": "string",
                "enum": [
                  "none",
                  "monthly",
                  "annually"
                ]
              },
              "unit": {
                "description": "Unit of consumption this plan charges against (e.g. user).",
                "x-go-type": "PlanUnit",
                "x-oapi-codegen-extra-tags": {
                  "db": "unit",
                  "json": "unit",
                  "csv": "unit"
                },
                "type": "string",
                "enum": [
                  "user",
                  "free"
                ]
              },
              "minimumUnits": {
                "type": "integer",
                "description": "Minimum number of units required for the plan.",
                "x-oapi-codegen-extra-tags": {
                  "db": "minimum_units",
                  "json": "minimumUnits",
                  "csv": "minimum_units"
                },
                "minimum": 0
              },
              "pricePerUnit": {
                "type": "number",
                "description": "Price per unit of the plan.",
                "x-oapi-codegen-extra-tags": {
                  "db": "price_per_unit",
                  "json": "pricePerUnit",
                  "csv": "price_per_unit"
                },
                "minimum": 0
              },
              "currency": {
                "description": "Currency in which the plan is priced.",
                "x-go-type": "Currency",
                "x-oapi-codegen-extra-tags": {
                  "db": "currency",
                  "json": "currency",
                  "csv": "currency"
                },
                "type": "string",
                "enum": [
                  "usd"
                ]
              }
            }
          },
          "quantity": {
            "type": "integer",
            "description": "Number of units subscribed (eg number of users).",
            "x-oapi-codegen-extra-tags": {
              "db": "quantity",
              "json": "quantity"
            },
            "minimum": 0
          },
          "startDate": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the subscription period started.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "start_date",
              "json": "startDate"
            }
          },
          "endDate": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the current subscription period ends.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "end_date",
              "json": "endDate"
            }
          },
          "status": {
            "description": "Current status of the subscription (e.g. active, past_due, canceled).",
            "x-go-type": "SubscriptionStatus",
            "x-oapi-codegen-extra-tags": {
              "db": "status",
              "json": "status"
            },
            "type": "string",
            "enum": [
              "incomplete",
              "incomplete_expired",
              "trialing",
              "active",
              "past_due",
              "canceled",
              "unpaid"
            ],
            "x-enumDescriptions": {
              "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
              "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
              "trialing": "The subscription is currently in a trial period before the first payment is due.",
              "active": "The subscription is active, and billing is functioning normally.",
              "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
              "canceled": "The subscription has been canceled and will no longer generate invoices.",
              "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the subscription was created.",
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
            "description": "Timestamp when the subscription was last updated.",
            "x-go-type": "time.Time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            }
          },
          "deletedAt": {
            "description": "Timestamp when the subscription was soft-deleted, if applicable.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type": "sql.NullTime",
            "x-go-type-import": {
              "path": "database/sql"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "billingId": {
            "type": "string",
            "description": "Billing ID of the subscription. The ID of the subscription in the external billing system (for example, Stripe).",
            "x-id-format": "external",
            "x-go-name": "BillingID",
            "x-oapi-codegen-extra-tags": {
              "db": "billing_id",
              "json": "billingId"
            },
            "maxLength": 500,
            "pattern": "^[A-Za-z0-9_\\-]+$"
          }
        }
      },
      "SubscriptionStatus": {
        "type": "string",
        "description": "Possible statuses of a Stripe subscription.",
        "enum": [
          "incomplete",
          "incomplete_expired",
          "trialing",
          "active",
          "past_due",
          "canceled",
          "unpaid"
        ],
        "x-enumDescriptions": {
          "incomplete": "The subscription has been created, but the initial payment is pending. It may transition to 'active' or 'incomplete_expired'.",
          "incomplete_expired": "The subscription was created but never activated due to failed initial payment. It is now expired.",
          "trialing": "The subscription is currently in a trial period before the first payment is due.",
          "active": "The subscription is active, and billing is functioning normally.",
          "past_due": "The latest payment attempt failed, but the subscription remains active. Stripe may retry the charge.",
          "canceled": "The subscription has been canceled and will no longer generate invoices.",
          "unpaid": "The subscription is still technically active but has unpaid invoices and is no longer generating new invoices."
        }
      }
    }
  }
};

export default SubscriptionSchema;
