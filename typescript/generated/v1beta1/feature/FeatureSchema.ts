/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const FeatureSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Feature",
    "description": "OpenAPI schema for the Features construct - the quantified entitlements granted by Meshery Cloud subscription plans.",
    "version": "v1beta1",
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
      "name": "Features",
      "description": "Operations related to features and entitlements"
    }
  ],
  "paths": {
    "/api/entitlement/features": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Features"
        ],
        "summary": "Get all features defined across plans",
        "operationId": "getFeatures",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Get responses by page",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Features response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "description": "List of features.",
                  "items": {
                    "x-go-type": "Feature",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "A feature is a quantified entitlement granted to an organization through its subscription plan, such as the number of components allowed in a design.",
                    "required": [
                      "id",
                      "plan_id",
                      "name",
                      "quantity",
                      "created_at",
                      "updated_at"
                    ],
                    "properties": {
                      "id": {
                        "description": "Unique identifier for the feature.",
                        "x-go-name": "ID",
                        "x-oapi-codegen-extra-tags": {
                          "db": "id",
                          "csv": "id"
                        },
                        "x-order": 1,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "plan_id": {
                        "description": "Identifier of the plan granting this feature.",
                        "x-go-name": "PlanId",
                        "x-oapi-codegen-extra-tags": {
                          "db": "plan_id",
                          "csv": "plan_id"
                        },
                        "x-order": 2,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "plan": {
                        "description": "The plan granting this feature. Populated only when the association is explicitly loaded.",
                        "x-go-type": "planv1beta3.Plan",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/plan",
                          "name": "planv1beta3"
                        },
                        "x-oapi-codegen-extra-tags": {
                          "belongs_to": "plans",
                          "fk_id": "PlanId",
                          "json": "plan,omitempty"
                        },
                        "x-order": 3,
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
                            "description": "Unique identifier for the plan.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id",
                              "csv": "id"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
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
                      "name": {
                        "description": "Name of the entitled feature.",
                        "x-go-type": "FeatureName",
                        "x-oapi-codegen-extra-tags": {
                          "db": "name",
                          "csv": "name"
                        },
                        "x-order": 4,
                        "type": "string",
                        "x-enum-casing-exempt": true,
                        "enum": [
                          "ComponentsInDesign",
                          "RelationshipsInDesign",
                          "DesignsInWorkspace",
                          "WorkspacesInOrganization",
                          "ImageSizeInDesign",
                          "SizePerDesign",
                          "BlowhornProfiles",
                          "BlowhornBrowserAutomation",
                          "BlowhornScheduler",
                          "BlowhornDevicesPerSeat",
                          "BlowhornPlatformLinkedIn",
                          "BlowhornPlatformX",
                          "BlowhornPlatformReddit",
                          "BlowhornPlatformHackerNews",
                          "BlowhornPlatformSlack",
                          "BlowhornPlatformBluesky",
                          "BlowhornPlatformGitHub",
                          "BlowhornPlatformBlog",
                          "SchedulesPerDay",
                          "ContentItemsPerDay",
                          "PendingMediaUploadsPerMember",
                          "BlowhornAnalyticsHistoryDays",
                          "BlowhornAnalyticsReports",
                          "BlowhornAnalyticsRollup",
                          "BlowhornVoices",
                          "BlowhornPublishApproval",
                          "HostedSending",
                          "HostedSendsPerDay",
                          "HostedRunsAtOnce",
                          "HostedReadings"
                        ],
                        "x-enumDescriptions": {
                          "ComponentsInDesign": "Maximum number of components in a single design; 999999999999 is unlimited.",
                          "RelationshipsInDesign": "Maximum number of relationships in a single design; 999999999999 is unlimited.",
                          "DesignsInWorkspace": "Maximum number of designs in a single workspace; 999999999999 is unlimited.",
                          "WorkspacesInOrganization": "Maximum number of workspaces in an organization; 999999999999 is unlimited.",
                          "ImageSizeInDesign": "Maximum size, in bytes, of an image embedded in a design; 999999999999 is unlimited.",
                          "SizePerDesign": "Maximum size of a single design; 999999999999 is unlimited.",
                          "BlowhornProfiles": "Maximum number of posting profiles the organization may hold; 999999999999 is unlimited.",
                          "BlowhornBrowserAutomation": "The client may publish through browser automation; granted when quantity is greater than 0.",
                          "BlowhornScheduler": "The client may run scheduled publishes; granted when quantity is greater than 0.",
                          "BlowhornDevicesPerSeat": "Maximum number of devices one seat may publish from; 999999999999 is unlimited.",
                          "BlowhornPlatformLinkedIn": "The client may publish to LinkedIn; granted when quantity is greater than 0.",
                          "BlowhornPlatformX": "The client may publish to X; granted when quantity is greater than 0.",
                          "BlowhornPlatformReddit": "The client may publish to Reddit; granted when quantity is greater than 0.",
                          "BlowhornPlatformHackerNews": "The client may publish to Hacker News; granted when quantity is greater than 0.",
                          "BlowhornPlatformSlack": "The client may publish to Slack; granted when quantity is greater than 0.",
                          "BlowhornPlatformBluesky": "The client may publish to Bluesky; granted when quantity is greater than 0.",
                          "BlowhornPlatformGitHub": "The client may publish to GitHub; granted when quantity is greater than 0.",
                          "BlowhornPlatformBlog": "The client may publish to a blog; granted when quantity is greater than 0.",
                          "SchedulesPerDay": "Maximum number of schedules an organization may create per UTC day, counting every create since UTC midnight (deleted schedules included) by whoever made it; 999999999999 is unlimited.",
                          "ContentItemsPerDay": "Maximum number of content items an organization may create per UTC day, counting every create since UTC midnight (deleted items included) by whoever made it; 999999999999 is unlimited.",
                          "PendingMediaUploadsPerMember": "Maximum number of pending media uploads a member may hold in an organization at once, counting those started by any caller acting for the member; 999999999999 is unlimited.",
                          "BlowhornAnalyticsHistoryDays": "Maximum number of days, counted back from today, of analytics history the organization may see on a read; 999999999999 is unlimited. It limits what is shown, never what is kept or written.",
                          "BlowhornAnalyticsReports": "The client may export analytics reports; granted when quantity is greater than 0, and quarterly snapshots, scheduled delivery and snapshot shares where quantity is 2.",
                          "BlowhornAnalyticsRollup": "The client may read analytics totals across every seat of the workspace; granted when quantity is greater than 0.",
                          "BlowhornVoices": "Maximum number of voices, meaning v1beta3 profiles, the organization may run; 999999999999 is unlimited. Profiles past the count sit out, the ones added last first.",
                          "BlowhornPublishApproval": "The client may require approval before publishing (the Team plan); granted when quantity is greater than 0.",
                          "HostedSending": "A hosted runner may run the organization's schedules that send (post, upload and the other actions that change a platform), instead of a client computer; granted when quantity is greater than 0. The plan grants it; `HostedSendsPerDay` limits how much.",
                          "HostedSendsPerDay": "Maximum number of hosted sending runs an organization may start per UTC day, counting every run a hosted runner took since UTC midnight for a schedule that sends, whoever owns the schedule, except a take that ended without a recorded send attempt (no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)); 999999999999 is unlimited. Granted only with `HostedSending`. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap. Hosted readings are never counted.",
                          "HostedRunsAtOnce": "Maximum number of hosted runs of any kind (sending or readings) an organization may have in progress at once, counting every live hosted claim; 999999999999 is unlimited. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap.",
                          "HostedReadings": "A hosted runner may collect the organization's analytics readings (the `analytics` action) instead of a client computer; granted when quantity is greater than 0. Independent of `HostedSending`, and never counted against `HostedSendsPerDay`."
                        },
                        "x-enumTitles": {
                          "ComponentsInDesign": "Components per design",
                          "RelationshipsInDesign": "Relationships per design",
                          "DesignsInWorkspace": "Designs per workspace",
                          "WorkspacesInOrganization": "Workspaces per organization",
                          "ImageSizeInDesign": "Image size in a design",
                          "SizePerDesign": "Size of a design",
                          "BlowhornProfiles": "Blowhorn posting profiles",
                          "BlowhornBrowserAutomation": "Blowhorn browser automation",
                          "BlowhornScheduler": "Blowhorn scheduled publishing",
                          "BlowhornDevicesPerSeat": "Blowhorn devices per seat",
                          "BlowhornPlatformLinkedIn": "Blowhorn publishing to LinkedIn",
                          "BlowhornPlatformX": "Blowhorn publishing to X",
                          "BlowhornPlatformReddit": "Blowhorn publishing to Reddit",
                          "BlowhornPlatformHackerNews": "Blowhorn publishing to Hacker News",
                          "BlowhornPlatformSlack": "Blowhorn publishing to Slack",
                          "BlowhornPlatformBluesky": "Blowhorn publishing to Bluesky",
                          "BlowhornPlatformGitHub": "Blowhorn publishing to GitHub",
                          "BlowhornPlatformBlog": "Blowhorn publishing to a blog",
                          "SchedulesPerDay": "Schedules created per day",
                          "ContentItemsPerDay": "Content items created per day",
                          "PendingMediaUploadsPerMember": "Pending media uploads per member",
                          "BlowhornAnalyticsHistoryDays": "Blowhorn analytics history days",
                          "BlowhornAnalyticsReports": "Blowhorn analytics reports",
                          "BlowhornAnalyticsRollup": "Blowhorn workspace analytics",
                          "BlowhornVoices": "Blowhorn voices",
                          "BlowhornPublishApproval": "Blowhorn approval before publishing",
                          "HostedSending": "Hosted sending",
                          "HostedSendsPerDay": "Hosted sends per day",
                          "HostedRunsAtOnce": "Hosted runs at once",
                          "HostedReadings": "Hosted analytics readings"
                        }
                      },
                      "quantity": {
                        "type": "number",
                        "format": "double",
                        "description": "Quantity of the feature granted by the plan. For a cap-style feature this is the maximum, and the sentinel value 999999999999 denotes unlimited. For a capability-style feature any value greater than 0 grants the capability.",
                        "minimum": 0,
                        "x-oapi-codegen-extra-tags": {
                          "db": "quantity",
                          "csv": "quantity"
                        },
                        "x-order": 5
                      },
                      "created_at": {
                        "x-oapi-codegen-extra-tags": {
                          "db": "created_at",
                          "yaml": "created_at"
                        },
                        "x-order": 6,
                        "description": "Timestamp when the resource was created.",
                        "x-go-type": "time.Time",
                        "type": "string",
                        "format": "date-time",
                        "x-go-name": "CreatedAt",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "updated_at": {
                        "x-oapi-codegen-extra-tags": {
                          "db": "updated_at",
                          "yaml": "updated_at"
                        },
                        "x-order": 7,
                        "description": "Timestamp when the resource was updated.",
                        "x-go-type": "time.Time",
                        "type": "string",
                        "format": "date-time",
                        "x-go-name": "UpdatedAt",
                        "x-go-type-skip-optional-pointer": true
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
    "/api/entitlement/subscriptions/organizations/{orgId}/features": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Features"
        ],
        "summary": "Get the active features entitled to an organization through its subscriptions",
        "description": "Returns the features the organization's active subscriptions entitle it to. When `X-Current-Orgid` is also sent, it must name the same organization as `orgId`; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md). When `X-Current-Orgid` is omitted, the path `orgId` names the acting organization (subject to the live-membership rule) and does not have to equal a selected organization.\n",
        "operationId": "getFeaturesByOrganization",
        "x-mcp": {
          "expose": true,
          "title": "Get the features of an organization",
          "scope": "account:read",
          "description": "Read-only. Returns the features the organization's active subscriptions entitle it to. When `X-Current-Orgid` is also sent, it must name the same organization as `orgId`; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md). When `X-Current-Orgid` is omitted, the path `orgId` names the acting organization (subject to the live-membership rule) and does not have to equal a selected organization."
        },
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "The ID of the organization",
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
            "description": "Features response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "description": "List of features.",
                  "items": {
                    "x-go-type": "Feature",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "A feature is a quantified entitlement granted to an organization through its subscription plan, such as the number of components allowed in a design.",
                    "required": [
                      "id",
                      "plan_id",
                      "name",
                      "quantity",
                      "created_at",
                      "updated_at"
                    ],
                    "properties": {
                      "id": {
                        "description": "Unique identifier for the feature.",
                        "x-go-name": "ID",
                        "x-oapi-codegen-extra-tags": {
                          "db": "id",
                          "csv": "id"
                        },
                        "x-order": 1,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "plan_id": {
                        "description": "Identifier of the plan granting this feature.",
                        "x-go-name": "PlanId",
                        "x-oapi-codegen-extra-tags": {
                          "db": "plan_id",
                          "csv": "plan_id"
                        },
                        "x-order": 2,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "plan": {
                        "description": "The plan granting this feature. Populated only when the association is explicitly loaded.",
                        "x-go-type": "planv1beta3.Plan",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/plan",
                          "name": "planv1beta3"
                        },
                        "x-oapi-codegen-extra-tags": {
                          "belongs_to": "plans",
                          "fk_id": "PlanId",
                          "json": "plan,omitempty"
                        },
                        "x-order": 3,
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
                            "description": "Unique identifier for the plan.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id",
                              "csv": "id"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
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
                      "name": {
                        "description": "Name of the entitled feature.",
                        "x-go-type": "FeatureName",
                        "x-oapi-codegen-extra-tags": {
                          "db": "name",
                          "csv": "name"
                        },
                        "x-order": 4,
                        "type": "string",
                        "x-enum-casing-exempt": true,
                        "enum": [
                          "ComponentsInDesign",
                          "RelationshipsInDesign",
                          "DesignsInWorkspace",
                          "WorkspacesInOrganization",
                          "ImageSizeInDesign",
                          "SizePerDesign",
                          "BlowhornProfiles",
                          "BlowhornBrowserAutomation",
                          "BlowhornScheduler",
                          "BlowhornDevicesPerSeat",
                          "BlowhornPlatformLinkedIn",
                          "BlowhornPlatformX",
                          "BlowhornPlatformReddit",
                          "BlowhornPlatformHackerNews",
                          "BlowhornPlatformSlack",
                          "BlowhornPlatformBluesky",
                          "BlowhornPlatformGitHub",
                          "BlowhornPlatformBlog",
                          "SchedulesPerDay",
                          "ContentItemsPerDay",
                          "PendingMediaUploadsPerMember",
                          "BlowhornAnalyticsHistoryDays",
                          "BlowhornAnalyticsReports",
                          "BlowhornAnalyticsRollup",
                          "BlowhornVoices",
                          "BlowhornPublishApproval",
                          "HostedSending",
                          "HostedSendsPerDay",
                          "HostedRunsAtOnce",
                          "HostedReadings"
                        ],
                        "x-enumDescriptions": {
                          "ComponentsInDesign": "Maximum number of components in a single design; 999999999999 is unlimited.",
                          "RelationshipsInDesign": "Maximum number of relationships in a single design; 999999999999 is unlimited.",
                          "DesignsInWorkspace": "Maximum number of designs in a single workspace; 999999999999 is unlimited.",
                          "WorkspacesInOrganization": "Maximum number of workspaces in an organization; 999999999999 is unlimited.",
                          "ImageSizeInDesign": "Maximum size, in bytes, of an image embedded in a design; 999999999999 is unlimited.",
                          "SizePerDesign": "Maximum size of a single design; 999999999999 is unlimited.",
                          "BlowhornProfiles": "Maximum number of posting profiles the organization may hold; 999999999999 is unlimited.",
                          "BlowhornBrowserAutomation": "The client may publish through browser automation; granted when quantity is greater than 0.",
                          "BlowhornScheduler": "The client may run scheduled publishes; granted when quantity is greater than 0.",
                          "BlowhornDevicesPerSeat": "Maximum number of devices one seat may publish from; 999999999999 is unlimited.",
                          "BlowhornPlatformLinkedIn": "The client may publish to LinkedIn; granted when quantity is greater than 0.",
                          "BlowhornPlatformX": "The client may publish to X; granted when quantity is greater than 0.",
                          "BlowhornPlatformReddit": "The client may publish to Reddit; granted when quantity is greater than 0.",
                          "BlowhornPlatformHackerNews": "The client may publish to Hacker News; granted when quantity is greater than 0.",
                          "BlowhornPlatformSlack": "The client may publish to Slack; granted when quantity is greater than 0.",
                          "BlowhornPlatformBluesky": "The client may publish to Bluesky; granted when quantity is greater than 0.",
                          "BlowhornPlatformGitHub": "The client may publish to GitHub; granted when quantity is greater than 0.",
                          "BlowhornPlatformBlog": "The client may publish to a blog; granted when quantity is greater than 0.",
                          "SchedulesPerDay": "Maximum number of schedules an organization may create per UTC day, counting every create since UTC midnight (deleted schedules included) by whoever made it; 999999999999 is unlimited.",
                          "ContentItemsPerDay": "Maximum number of content items an organization may create per UTC day, counting every create since UTC midnight (deleted items included) by whoever made it; 999999999999 is unlimited.",
                          "PendingMediaUploadsPerMember": "Maximum number of pending media uploads a member may hold in an organization at once, counting those started by any caller acting for the member; 999999999999 is unlimited.",
                          "BlowhornAnalyticsHistoryDays": "Maximum number of days, counted back from today, of analytics history the organization may see on a read; 999999999999 is unlimited. It limits what is shown, never what is kept or written.",
                          "BlowhornAnalyticsReports": "The client may export analytics reports; granted when quantity is greater than 0, and quarterly snapshots, scheduled delivery and snapshot shares where quantity is 2.",
                          "BlowhornAnalyticsRollup": "The client may read analytics totals across every seat of the workspace; granted when quantity is greater than 0.",
                          "BlowhornVoices": "Maximum number of voices, meaning v1beta3 profiles, the organization may run; 999999999999 is unlimited. Profiles past the count sit out, the ones added last first.",
                          "BlowhornPublishApproval": "The client may require approval before publishing (the Team plan); granted when quantity is greater than 0.",
                          "HostedSending": "A hosted runner may run the organization's schedules that send (post, upload and the other actions that change a platform), instead of a client computer; granted when quantity is greater than 0. The plan grants it; `HostedSendsPerDay` limits how much.",
                          "HostedSendsPerDay": "Maximum number of hosted sending runs an organization may start per UTC day, counting every run a hosted runner took since UTC midnight for a schedule that sends, whoever owns the schedule, except a take that ended without a recorded send attempt (no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)); 999999999999 is unlimited. Granted only with `HostedSending`. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap. Hosted readings are never counted.",
                          "HostedRunsAtOnce": "Maximum number of hosted runs of any kind (sending or readings) an organization may have in progress at once, counting every live hosted claim; 999999999999 is unlimited. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap.",
                          "HostedReadings": "A hosted runner may collect the organization's analytics readings (the `analytics` action) instead of a client computer; granted when quantity is greater than 0. Independent of `HostedSending`, and never counted against `HostedSendsPerDay`."
                        },
                        "x-enumTitles": {
                          "ComponentsInDesign": "Components per design",
                          "RelationshipsInDesign": "Relationships per design",
                          "DesignsInWorkspace": "Designs per workspace",
                          "WorkspacesInOrganization": "Workspaces per organization",
                          "ImageSizeInDesign": "Image size in a design",
                          "SizePerDesign": "Size of a design",
                          "BlowhornProfiles": "Blowhorn posting profiles",
                          "BlowhornBrowserAutomation": "Blowhorn browser automation",
                          "BlowhornScheduler": "Blowhorn scheduled publishing",
                          "BlowhornDevicesPerSeat": "Blowhorn devices per seat",
                          "BlowhornPlatformLinkedIn": "Blowhorn publishing to LinkedIn",
                          "BlowhornPlatformX": "Blowhorn publishing to X",
                          "BlowhornPlatformReddit": "Blowhorn publishing to Reddit",
                          "BlowhornPlatformHackerNews": "Blowhorn publishing to Hacker News",
                          "BlowhornPlatformSlack": "Blowhorn publishing to Slack",
                          "BlowhornPlatformBluesky": "Blowhorn publishing to Bluesky",
                          "BlowhornPlatformGitHub": "Blowhorn publishing to GitHub",
                          "BlowhornPlatformBlog": "Blowhorn publishing to a blog",
                          "SchedulesPerDay": "Schedules created per day",
                          "ContentItemsPerDay": "Content items created per day",
                          "PendingMediaUploadsPerMember": "Pending media uploads per member",
                          "BlowhornAnalyticsHistoryDays": "Blowhorn analytics history days",
                          "BlowhornAnalyticsReports": "Blowhorn analytics reports",
                          "BlowhornAnalyticsRollup": "Blowhorn workspace analytics",
                          "BlowhornVoices": "Blowhorn voices",
                          "BlowhornPublishApproval": "Blowhorn approval before publishing",
                          "HostedSending": "Hosted sending",
                          "HostedSendsPerDay": "Hosted sends per day",
                          "HostedRunsAtOnce": "Hosted runs at once",
                          "HostedReadings": "Hosted analytics readings"
                        }
                      },
                      "quantity": {
                        "type": "number",
                        "format": "double",
                        "description": "Quantity of the feature granted by the plan. For a cap-style feature this is the maximum, and the sentinel value 999999999999 denotes unlimited. For a capability-style feature any value greater than 0 grants the capability.",
                        "minimum": 0,
                        "x-oapi-codegen-extra-tags": {
                          "db": "quantity",
                          "csv": "quantity"
                        },
                        "x-order": 5
                      },
                      "created_at": {
                        "x-oapi-codegen-extra-tags": {
                          "db": "created_at",
                          "yaml": "created_at"
                        },
                        "x-order": 6,
                        "description": "Timestamp when the resource was created.",
                        "x-go-type": "time.Time",
                        "type": "string",
                        "format": "date-time",
                        "x-go-name": "CreatedAt",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "updated_at": {
                        "x-oapi-codegen-extra-tags": {
                          "db": "updated_at",
                          "yaml": "updated_at"
                        },
                        "x-order": 7,
                        "description": "Timestamp when the resource was updated.",
                        "x-go-type": "time.Time",
                        "type": "string",
                        "format": "date-time",
                        "x-go-name": "UpdatedAt",
                        "x-go-type-skip-optional-pointer": true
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
      "orgId": {
        "name": "orgId",
        "in": "path",
        "description": "The ID of the organization",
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
      "page": {
        "name": "page",
        "in": "query",
        "description": "Get responses by page",
        "schema": {
          "type": "string"
        }
      },
      "pagesize": {
        "name": "pagesize",
        "in": "query",
        "description": "Get responses by pagesize",
        "schema": {
          "type": "string"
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
    "schemas": {
      "Feature": {
        "type": "object",
        "additionalProperties": false,
        "description": "A feature is a quantified entitlement granted to an organization through its subscription plan, such as the number of components allowed in a design.",
        "required": [
          "id",
          "plan_id",
          "name",
          "quantity",
          "created_at",
          "updated_at"
        ],
        "properties": {
          "id": {
            "description": "Unique identifier for the feature.",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "csv": "id"
            },
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "plan_id": {
            "description": "Identifier of the plan granting this feature.",
            "x-go-name": "PlanId",
            "x-oapi-codegen-extra-tags": {
              "db": "plan_id",
              "csv": "plan_id"
            },
            "x-order": 2,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "plan": {
            "description": "The plan granting this feature. Populated only when the association is explicitly loaded.",
            "x-go-type": "planv1beta3.Plan",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/plan",
              "name": "planv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "belongs_to": "plans",
              "fk_id": "PlanId",
              "json": "plan,omitempty"
            },
            "x-order": 3,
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
                "description": "Unique identifier for the plan.",
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "json": "id",
                  "csv": "id"
                },
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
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
          "name": {
            "description": "Name of the entitled feature.",
            "x-go-type": "FeatureName",
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "csv": "name"
            },
            "x-order": 4,
            "type": "string",
            "x-enum-casing-exempt": true,
            "enum": [
              "ComponentsInDesign",
              "RelationshipsInDesign",
              "DesignsInWorkspace",
              "WorkspacesInOrganization",
              "ImageSizeInDesign",
              "SizePerDesign",
              "BlowhornProfiles",
              "BlowhornBrowserAutomation",
              "BlowhornScheduler",
              "BlowhornDevicesPerSeat",
              "BlowhornPlatformLinkedIn",
              "BlowhornPlatformX",
              "BlowhornPlatformReddit",
              "BlowhornPlatformHackerNews",
              "BlowhornPlatformSlack",
              "BlowhornPlatformBluesky",
              "BlowhornPlatformGitHub",
              "BlowhornPlatformBlog",
              "SchedulesPerDay",
              "ContentItemsPerDay",
              "PendingMediaUploadsPerMember",
              "BlowhornAnalyticsHistoryDays",
              "BlowhornAnalyticsReports",
              "BlowhornAnalyticsRollup",
              "BlowhornVoices",
              "BlowhornPublishApproval",
              "HostedSending",
              "HostedSendsPerDay",
              "HostedRunsAtOnce",
              "HostedReadings"
            ],
            "x-enumDescriptions": {
              "ComponentsInDesign": "Maximum number of components in a single design; 999999999999 is unlimited.",
              "RelationshipsInDesign": "Maximum number of relationships in a single design; 999999999999 is unlimited.",
              "DesignsInWorkspace": "Maximum number of designs in a single workspace; 999999999999 is unlimited.",
              "WorkspacesInOrganization": "Maximum number of workspaces in an organization; 999999999999 is unlimited.",
              "ImageSizeInDesign": "Maximum size, in bytes, of an image embedded in a design; 999999999999 is unlimited.",
              "SizePerDesign": "Maximum size of a single design; 999999999999 is unlimited.",
              "BlowhornProfiles": "Maximum number of posting profiles the organization may hold; 999999999999 is unlimited.",
              "BlowhornBrowserAutomation": "The client may publish through browser automation; granted when quantity is greater than 0.",
              "BlowhornScheduler": "The client may run scheduled publishes; granted when quantity is greater than 0.",
              "BlowhornDevicesPerSeat": "Maximum number of devices one seat may publish from; 999999999999 is unlimited.",
              "BlowhornPlatformLinkedIn": "The client may publish to LinkedIn; granted when quantity is greater than 0.",
              "BlowhornPlatformX": "The client may publish to X; granted when quantity is greater than 0.",
              "BlowhornPlatformReddit": "The client may publish to Reddit; granted when quantity is greater than 0.",
              "BlowhornPlatformHackerNews": "The client may publish to Hacker News; granted when quantity is greater than 0.",
              "BlowhornPlatformSlack": "The client may publish to Slack; granted when quantity is greater than 0.",
              "BlowhornPlatformBluesky": "The client may publish to Bluesky; granted when quantity is greater than 0.",
              "BlowhornPlatformGitHub": "The client may publish to GitHub; granted when quantity is greater than 0.",
              "BlowhornPlatformBlog": "The client may publish to a blog; granted when quantity is greater than 0.",
              "SchedulesPerDay": "Maximum number of schedules an organization may create per UTC day, counting every create since UTC midnight (deleted schedules included) by whoever made it; 999999999999 is unlimited.",
              "ContentItemsPerDay": "Maximum number of content items an organization may create per UTC day, counting every create since UTC midnight (deleted items included) by whoever made it; 999999999999 is unlimited.",
              "PendingMediaUploadsPerMember": "Maximum number of pending media uploads a member may hold in an organization at once, counting those started by any caller acting for the member; 999999999999 is unlimited.",
              "BlowhornAnalyticsHistoryDays": "Maximum number of days, counted back from today, of analytics history the organization may see on a read; 999999999999 is unlimited. It limits what is shown, never what is kept or written.",
              "BlowhornAnalyticsReports": "The client may export analytics reports; granted when quantity is greater than 0, and quarterly snapshots, scheduled delivery and snapshot shares where quantity is 2.",
              "BlowhornAnalyticsRollup": "The client may read analytics totals across every seat of the workspace; granted when quantity is greater than 0.",
              "BlowhornVoices": "Maximum number of voices, meaning v1beta3 profiles, the organization may run; 999999999999 is unlimited. Profiles past the count sit out, the ones added last first.",
              "BlowhornPublishApproval": "The client may require approval before publishing (the Team plan); granted when quantity is greater than 0.",
              "HostedSending": "A hosted runner may run the organization's schedules that send (post, upload and the other actions that change a platform), instead of a client computer; granted when quantity is greater than 0. The plan grants it; `HostedSendsPerDay` limits how much.",
              "HostedSendsPerDay": "Maximum number of hosted sending runs an organization may start per UTC day, counting every run a hosted runner took since UTC midnight for a schedule that sends, whoever owns the schedule, except a take that ended without a recorded send attempt (no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)); 999999999999 is unlimited. Granted only with `HostedSending`. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap. Hosted readings are never counted.",
              "HostedRunsAtOnce": "Maximum number of hosted runs of any kind (sending or readings) an organization may have in progress at once, counting every live hosted claim; 999999999999 is unlimited. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap.",
              "HostedReadings": "A hosted runner may collect the organization's analytics readings (the `analytics` action) instead of a client computer; granted when quantity is greater than 0. Independent of `HostedSending`, and never counted against `HostedSendsPerDay`."
            },
            "x-enumTitles": {
              "ComponentsInDesign": "Components per design",
              "RelationshipsInDesign": "Relationships per design",
              "DesignsInWorkspace": "Designs per workspace",
              "WorkspacesInOrganization": "Workspaces per organization",
              "ImageSizeInDesign": "Image size in a design",
              "SizePerDesign": "Size of a design",
              "BlowhornProfiles": "Blowhorn posting profiles",
              "BlowhornBrowserAutomation": "Blowhorn browser automation",
              "BlowhornScheduler": "Blowhorn scheduled publishing",
              "BlowhornDevicesPerSeat": "Blowhorn devices per seat",
              "BlowhornPlatformLinkedIn": "Blowhorn publishing to LinkedIn",
              "BlowhornPlatformX": "Blowhorn publishing to X",
              "BlowhornPlatformReddit": "Blowhorn publishing to Reddit",
              "BlowhornPlatformHackerNews": "Blowhorn publishing to Hacker News",
              "BlowhornPlatformSlack": "Blowhorn publishing to Slack",
              "BlowhornPlatformBluesky": "Blowhorn publishing to Bluesky",
              "BlowhornPlatformGitHub": "Blowhorn publishing to GitHub",
              "BlowhornPlatformBlog": "Blowhorn publishing to a blog",
              "SchedulesPerDay": "Schedules created per day",
              "ContentItemsPerDay": "Content items created per day",
              "PendingMediaUploadsPerMember": "Pending media uploads per member",
              "BlowhornAnalyticsHistoryDays": "Blowhorn analytics history days",
              "BlowhornAnalyticsReports": "Blowhorn analytics reports",
              "BlowhornAnalyticsRollup": "Blowhorn workspace analytics",
              "BlowhornVoices": "Blowhorn voices",
              "BlowhornPublishApproval": "Blowhorn approval before publishing",
              "HostedSending": "Hosted sending",
              "HostedSendsPerDay": "Hosted sends per day",
              "HostedRunsAtOnce": "Hosted runs at once",
              "HostedReadings": "Hosted analytics readings"
            }
          },
          "quantity": {
            "type": "number",
            "format": "double",
            "description": "Quantity of the feature granted by the plan. For a cap-style feature this is the maximum, and the sentinel value 999999999999 denotes unlimited. For a capability-style feature any value greater than 0 grants the capability.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "db": "quantity",
              "csv": "quantity"
            },
            "x-order": 5
          },
          "created_at": {
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at"
            },
            "x-order": 6,
            "description": "Timestamp when the resource was created.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updated_at": {
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at"
            },
            "x-order": 7,
            "description": "Timestamp when the resource was updated.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "FeatureName": {
        "type": "string",
        "x-enum-casing-exempt": true,
        "enum": [
          "ComponentsInDesign",
          "RelationshipsInDesign",
          "DesignsInWorkspace",
          "WorkspacesInOrganization",
          "ImageSizeInDesign",
          "SizePerDesign",
          "BlowhornProfiles",
          "BlowhornBrowserAutomation",
          "BlowhornScheduler",
          "BlowhornDevicesPerSeat",
          "BlowhornPlatformLinkedIn",
          "BlowhornPlatformX",
          "BlowhornPlatformReddit",
          "BlowhornPlatformHackerNews",
          "BlowhornPlatformSlack",
          "BlowhornPlatformBluesky",
          "BlowhornPlatformGitHub",
          "BlowhornPlatformBlog",
          "SchedulesPerDay",
          "ContentItemsPerDay",
          "PendingMediaUploadsPerMember",
          "BlowhornAnalyticsHistoryDays",
          "BlowhornAnalyticsReports",
          "BlowhornAnalyticsRollup",
          "BlowhornVoices",
          "BlowhornPublishApproval",
          "HostedSending",
          "HostedSendsPerDay",
          "HostedRunsAtOnce",
          "HostedReadings"
        ],
        "x-enumDescriptions": {
          "ComponentsInDesign": "Maximum number of components in a single design; 999999999999 is unlimited.",
          "RelationshipsInDesign": "Maximum number of relationships in a single design; 999999999999 is unlimited.",
          "DesignsInWorkspace": "Maximum number of designs in a single workspace; 999999999999 is unlimited.",
          "WorkspacesInOrganization": "Maximum number of workspaces in an organization; 999999999999 is unlimited.",
          "ImageSizeInDesign": "Maximum size, in bytes, of an image embedded in a design; 999999999999 is unlimited.",
          "SizePerDesign": "Maximum size of a single design; 999999999999 is unlimited.",
          "BlowhornProfiles": "Maximum number of posting profiles the organization may hold; 999999999999 is unlimited.",
          "BlowhornBrowserAutomation": "The client may publish through browser automation; granted when quantity is greater than 0.",
          "BlowhornScheduler": "The client may run scheduled publishes; granted when quantity is greater than 0.",
          "BlowhornDevicesPerSeat": "Maximum number of devices one seat may publish from; 999999999999 is unlimited.",
          "BlowhornPlatformLinkedIn": "The client may publish to LinkedIn; granted when quantity is greater than 0.",
          "BlowhornPlatformX": "The client may publish to X; granted when quantity is greater than 0.",
          "BlowhornPlatformReddit": "The client may publish to Reddit; granted when quantity is greater than 0.",
          "BlowhornPlatformHackerNews": "The client may publish to Hacker News; granted when quantity is greater than 0.",
          "BlowhornPlatformSlack": "The client may publish to Slack; granted when quantity is greater than 0.",
          "BlowhornPlatformBluesky": "The client may publish to Bluesky; granted when quantity is greater than 0.",
          "BlowhornPlatformGitHub": "The client may publish to GitHub; granted when quantity is greater than 0.",
          "BlowhornPlatformBlog": "The client may publish to a blog; granted when quantity is greater than 0.",
          "SchedulesPerDay": "Maximum number of schedules an organization may create per UTC day, counting every create since UTC midnight (deleted schedules included) by whoever made it; 999999999999 is unlimited.",
          "ContentItemsPerDay": "Maximum number of content items an organization may create per UTC day, counting every create since UTC midnight (deleted items included) by whoever made it; 999999999999 is unlimited.",
          "PendingMediaUploadsPerMember": "Maximum number of pending media uploads a member may hold in an organization at once, counting those started by any caller acting for the member; 999999999999 is unlimited.",
          "BlowhornAnalyticsHistoryDays": "Maximum number of days, counted back from today, of analytics history the organization may see on a read; 999999999999 is unlimited. It limits what is shown, never what is kept or written.",
          "BlowhornAnalyticsReports": "The client may export analytics reports; granted when quantity is greater than 0, and quarterly snapshots, scheduled delivery and snapshot shares where quantity is 2.",
          "BlowhornAnalyticsRollup": "The client may read analytics totals across every seat of the workspace; granted when quantity is greater than 0.",
          "BlowhornVoices": "Maximum number of voices, meaning v1beta3 profiles, the organization may run; 999999999999 is unlimited. Profiles past the count sit out, the ones added last first.",
          "BlowhornPublishApproval": "The client may require approval before publishing (the Team plan); granted when quantity is greater than 0.",
          "HostedSending": "A hosted runner may run the organization's schedules that send (post, upload and the other actions that change a platform), instead of a client computer; granted when quantity is greater than 0. The plan grants it; `HostedSendsPerDay` limits how much.",
          "HostedSendsPerDay": "Maximum number of hosted sending runs an organization may start per UTC day, counting every run a hosted runner took since UTC midnight for a schedule that sends, whoever owns the schedule, except a take that ended without a recorded send attempt (no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)); 999999999999 is unlimited. Granted only with `HostedSending`. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap. Hosted readings are never counted.",
          "HostedRunsAtOnce": "Maximum number of hosted runs of any kind (sending or readings) an organization may have in progress at once, counting every live hosted claim; 999999999999 is unlimited. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap.",
          "HostedReadings": "A hosted runner may collect the organization's analytics readings (the `analytics` action) instead of a client computer; granted when quantity is greater than 0. Independent of `HostedSending`, and never counted against `HostedSendsPerDay`."
        },
        "x-enumTitles": {
          "ComponentsInDesign": "Components per design",
          "RelationshipsInDesign": "Relationships per design",
          "DesignsInWorkspace": "Designs per workspace",
          "WorkspacesInOrganization": "Workspaces per organization",
          "ImageSizeInDesign": "Image size in a design",
          "SizePerDesign": "Size of a design",
          "BlowhornProfiles": "Blowhorn posting profiles",
          "BlowhornBrowserAutomation": "Blowhorn browser automation",
          "BlowhornScheduler": "Blowhorn scheduled publishing",
          "BlowhornDevicesPerSeat": "Blowhorn devices per seat",
          "BlowhornPlatformLinkedIn": "Blowhorn publishing to LinkedIn",
          "BlowhornPlatformX": "Blowhorn publishing to X",
          "BlowhornPlatformReddit": "Blowhorn publishing to Reddit",
          "BlowhornPlatformHackerNews": "Blowhorn publishing to Hacker News",
          "BlowhornPlatformSlack": "Blowhorn publishing to Slack",
          "BlowhornPlatformBluesky": "Blowhorn publishing to Bluesky",
          "BlowhornPlatformGitHub": "Blowhorn publishing to GitHub",
          "BlowhornPlatformBlog": "Blowhorn publishing to a blog",
          "SchedulesPerDay": "Schedules created per day",
          "ContentItemsPerDay": "Content items created per day",
          "PendingMediaUploadsPerMember": "Pending media uploads per member",
          "BlowhornAnalyticsHistoryDays": "Blowhorn analytics history days",
          "BlowhornAnalyticsReports": "Blowhorn analytics reports",
          "BlowhornAnalyticsRollup": "Blowhorn workspace analytics",
          "BlowhornVoices": "Blowhorn voices",
          "BlowhornPublishApproval": "Blowhorn approval before publishing",
          "HostedSending": "Hosted sending",
          "HostedSendsPerDay": "Hosted sends per day",
          "HostedRunsAtOnce": "Hosted runs at once",
          "HostedReadings": "Hosted analytics readings"
        },
        "description": "Enumeration of feature names that can be granted by a plan. A feature is either a cap, where `quantity` is the maximum and 999999999999 denotes unlimited, or a capability, where any `quantity` greater than 0 grants it. A feature a plan does not list is not granted."
      },
      "FeaturesPage": {
        "type": "array",
        "description": "List of features.",
        "items": {
          "x-go-type": "Feature",
          "type": "object",
          "additionalProperties": false,
          "description": "A feature is a quantified entitlement granted to an organization through its subscription plan, such as the number of components allowed in a design.",
          "required": [
            "id",
            "plan_id",
            "name",
            "quantity",
            "created_at",
            "updated_at"
          ],
          "properties": {
            "id": {
              "description": "Unique identifier for the feature.",
              "x-go-name": "ID",
              "x-oapi-codegen-extra-tags": {
                "db": "id",
                "csv": "id"
              },
              "x-order": 1,
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            },
            "plan_id": {
              "description": "Identifier of the plan granting this feature.",
              "x-go-name": "PlanId",
              "x-oapi-codegen-extra-tags": {
                "db": "plan_id",
                "csv": "plan_id"
              },
              "x-order": 2,
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            },
            "plan": {
              "description": "The plan granting this feature. Populated only when the association is explicitly loaded.",
              "x-go-type": "planv1beta3.Plan",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/plan",
                "name": "planv1beta3"
              },
              "x-oapi-codegen-extra-tags": {
                "belongs_to": "plans",
                "fk_id": "PlanId",
                "json": "plan,omitempty"
              },
              "x-order": 3,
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
                  "description": "Unique identifier for the plan.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id",
                    "csv": "id"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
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
            "name": {
              "description": "Name of the entitled feature.",
              "x-go-type": "FeatureName",
              "x-oapi-codegen-extra-tags": {
                "db": "name",
                "csv": "name"
              },
              "x-order": 4,
              "type": "string",
              "x-enum-casing-exempt": true,
              "enum": [
                "ComponentsInDesign",
                "RelationshipsInDesign",
                "DesignsInWorkspace",
                "WorkspacesInOrganization",
                "ImageSizeInDesign",
                "SizePerDesign",
                "BlowhornProfiles",
                "BlowhornBrowserAutomation",
                "BlowhornScheduler",
                "BlowhornDevicesPerSeat",
                "BlowhornPlatformLinkedIn",
                "BlowhornPlatformX",
                "BlowhornPlatformReddit",
                "BlowhornPlatformHackerNews",
                "BlowhornPlatformSlack",
                "BlowhornPlatformBluesky",
                "BlowhornPlatformGitHub",
                "BlowhornPlatformBlog",
                "SchedulesPerDay",
                "ContentItemsPerDay",
                "PendingMediaUploadsPerMember",
                "BlowhornAnalyticsHistoryDays",
                "BlowhornAnalyticsReports",
                "BlowhornAnalyticsRollup",
                "BlowhornVoices",
                "BlowhornPublishApproval",
                "HostedSending",
                "HostedSendsPerDay",
                "HostedRunsAtOnce",
                "HostedReadings"
              ],
              "x-enumDescriptions": {
                "ComponentsInDesign": "Maximum number of components in a single design; 999999999999 is unlimited.",
                "RelationshipsInDesign": "Maximum number of relationships in a single design; 999999999999 is unlimited.",
                "DesignsInWorkspace": "Maximum number of designs in a single workspace; 999999999999 is unlimited.",
                "WorkspacesInOrganization": "Maximum number of workspaces in an organization; 999999999999 is unlimited.",
                "ImageSizeInDesign": "Maximum size, in bytes, of an image embedded in a design; 999999999999 is unlimited.",
                "SizePerDesign": "Maximum size of a single design; 999999999999 is unlimited.",
                "BlowhornProfiles": "Maximum number of posting profiles the organization may hold; 999999999999 is unlimited.",
                "BlowhornBrowserAutomation": "The client may publish through browser automation; granted when quantity is greater than 0.",
                "BlowhornScheduler": "The client may run scheduled publishes; granted when quantity is greater than 0.",
                "BlowhornDevicesPerSeat": "Maximum number of devices one seat may publish from; 999999999999 is unlimited.",
                "BlowhornPlatformLinkedIn": "The client may publish to LinkedIn; granted when quantity is greater than 0.",
                "BlowhornPlatformX": "The client may publish to X; granted when quantity is greater than 0.",
                "BlowhornPlatformReddit": "The client may publish to Reddit; granted when quantity is greater than 0.",
                "BlowhornPlatformHackerNews": "The client may publish to Hacker News; granted when quantity is greater than 0.",
                "BlowhornPlatformSlack": "The client may publish to Slack; granted when quantity is greater than 0.",
                "BlowhornPlatformBluesky": "The client may publish to Bluesky; granted when quantity is greater than 0.",
                "BlowhornPlatformGitHub": "The client may publish to GitHub; granted when quantity is greater than 0.",
                "BlowhornPlatformBlog": "The client may publish to a blog; granted when quantity is greater than 0.",
                "SchedulesPerDay": "Maximum number of schedules an organization may create per UTC day, counting every create since UTC midnight (deleted schedules included) by whoever made it; 999999999999 is unlimited.",
                "ContentItemsPerDay": "Maximum number of content items an organization may create per UTC day, counting every create since UTC midnight (deleted items included) by whoever made it; 999999999999 is unlimited.",
                "PendingMediaUploadsPerMember": "Maximum number of pending media uploads a member may hold in an organization at once, counting those started by any caller acting for the member; 999999999999 is unlimited.",
                "BlowhornAnalyticsHistoryDays": "Maximum number of days, counted back from today, of analytics history the organization may see on a read; 999999999999 is unlimited. It limits what is shown, never what is kept or written.",
                "BlowhornAnalyticsReports": "The client may export analytics reports; granted when quantity is greater than 0, and quarterly snapshots, scheduled delivery and snapshot shares where quantity is 2.",
                "BlowhornAnalyticsRollup": "The client may read analytics totals across every seat of the workspace; granted when quantity is greater than 0.",
                "BlowhornVoices": "Maximum number of voices, meaning v1beta3 profiles, the organization may run; 999999999999 is unlimited. Profiles past the count sit out, the ones added last first.",
                "BlowhornPublishApproval": "The client may require approval before publishing (the Team plan); granted when quantity is greater than 0.",
                "HostedSending": "A hosted runner may run the organization's schedules that send (post, upload and the other actions that change a platform), instead of a client computer; granted when quantity is greater than 0. The plan grants it; `HostedSendsPerDay` limits how much.",
                "HostedSendsPerDay": "Maximum number of hosted sending runs an organization may start per UTC day, counting every run a hosted runner took since UTC midnight for a schedule that sends, whoever owns the schedule, except a take that ended without a recorded send attempt (no `pending-send` ledger entry for its schedule written during the take by that take's own runner connection (a claim on it never moves, so the writer stays that connection)); 999999999999 is unlimited. Granted only with `HostedSending`. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap. Hosted readings are never counted.",
                "HostedRunsAtOnce": "Maximum number of hosted runs of any kind (sending or readings) an organization may have in progress at once, counting every live hosted claim; 999999999999 is unlimited. A plan that has not decided an amount lists the 999999999999 sentinel; unlisted reads as 0, as for every cap.",
                "HostedReadings": "A hosted runner may collect the organization's analytics readings (the `analytics` action) instead of a client computer; granted when quantity is greater than 0. Independent of `HostedSending`, and never counted against `HostedSendsPerDay`."
              },
              "x-enumTitles": {
                "ComponentsInDesign": "Components per design",
                "RelationshipsInDesign": "Relationships per design",
                "DesignsInWorkspace": "Designs per workspace",
                "WorkspacesInOrganization": "Workspaces per organization",
                "ImageSizeInDesign": "Image size in a design",
                "SizePerDesign": "Size of a design",
                "BlowhornProfiles": "Blowhorn posting profiles",
                "BlowhornBrowserAutomation": "Blowhorn browser automation",
                "BlowhornScheduler": "Blowhorn scheduled publishing",
                "BlowhornDevicesPerSeat": "Blowhorn devices per seat",
                "BlowhornPlatformLinkedIn": "Blowhorn publishing to LinkedIn",
                "BlowhornPlatformX": "Blowhorn publishing to X",
                "BlowhornPlatformReddit": "Blowhorn publishing to Reddit",
                "BlowhornPlatformHackerNews": "Blowhorn publishing to Hacker News",
                "BlowhornPlatformSlack": "Blowhorn publishing to Slack",
                "BlowhornPlatformBluesky": "Blowhorn publishing to Bluesky",
                "BlowhornPlatformGitHub": "Blowhorn publishing to GitHub",
                "BlowhornPlatformBlog": "Blowhorn publishing to a blog",
                "SchedulesPerDay": "Schedules created per day",
                "ContentItemsPerDay": "Content items created per day",
                "PendingMediaUploadsPerMember": "Pending media uploads per member",
                "BlowhornAnalyticsHistoryDays": "Blowhorn analytics history days",
                "BlowhornAnalyticsReports": "Blowhorn analytics reports",
                "BlowhornAnalyticsRollup": "Blowhorn workspace analytics",
                "BlowhornVoices": "Blowhorn voices",
                "BlowhornPublishApproval": "Blowhorn approval before publishing",
                "HostedSending": "Hosted sending",
                "HostedSendsPerDay": "Hosted sends per day",
                "HostedRunsAtOnce": "Hosted runs at once",
                "HostedReadings": "Hosted analytics readings"
              }
            },
            "quantity": {
              "type": "number",
              "format": "double",
              "description": "Quantity of the feature granted by the plan. For a cap-style feature this is the maximum, and the sentinel value 999999999999 denotes unlimited. For a capability-style feature any value greater than 0 grants the capability.",
              "minimum": 0,
              "x-oapi-codegen-extra-tags": {
                "db": "quantity",
                "csv": "quantity"
              },
              "x-order": 5
            },
            "created_at": {
              "x-oapi-codegen-extra-tags": {
                "db": "created_at",
                "yaml": "created_at"
              },
              "x-order": 6,
              "description": "Timestamp when the resource was created.",
              "x-go-type": "time.Time",
              "type": "string",
              "format": "date-time",
              "x-go-name": "CreatedAt",
              "x-go-type-skip-optional-pointer": true
            },
            "updated_at": {
              "x-oapi-codegen-extra-tags": {
                "db": "updated_at",
                "yaml": "updated_at"
              },
              "x-order": 7,
              "description": "Timestamp when the resource was updated.",
              "x-go-type": "time.Time",
              "type": "string",
              "format": "date-time",
              "x-go-name": "UpdatedAt",
              "x-go-type-skip-optional-pointer": true
            }
          }
        }
      }
    }
  }
};

export default FeatureSchema;
