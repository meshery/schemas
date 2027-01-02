/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const PlanSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Plan",
    "description": "OpenAPI schema for subscription plan management in Meshery Cloud, and\nthe compact entitlement summary of the session organization\n(`getEntitlementSummary`): what its plan grants, the caps it and the\nserver apply, and how much of each is in use. The summary is computed\nper request from the organization's entitling subscriptions, its plan\nfeatures and its usage, and nothing is stored (docs/analytics-contract.md,\n\"Entitlement summary\").\n",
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
      "name": "Plans",
      "description": "Operations related to plans"
    }
  ],
  "paths": {
    "/api/entitlement/plans": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "operationId": "getPlans",
        "description": "Returns a paginated list of subscription plans supported by the platform.",
        "tags": [
          "Plans"
        ],
        "summary": "Get all plans supported by the system",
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
          }
        ],
        "responses": {
          "200": {
            "description": "Plans response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "Plan entity schema.",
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
    "/api/entitlement/summary": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "operationId": "getEntitlementSummary",
        "tags": [
          "Plans"
        ],
        "summary": "Get the entitlement summary of the organization",
        "x-mcp": {
          "expose": true,
          "title": "Read what the plan allows",
          "scope": "account:read",
          "description": "Read-only. Returns what the organization's plan allows and how much of it is in use, so you can plan work that will not be refused. `plan` is the plan's `name` and `status` (`active` or `trialing`), or null when no subscription entitles the organization. `platforms` lists the platforms its plan lets it publish to; `browserAutomation` and `scheduler` say whether publishing through a browser and scheduled publishing are granted. `publishApprovalRequired` is a plan fact, the same for every caller: true means the plan has publish approval, so an item written by a caller without the Decide Content Item Approvals permission lands held until a person approves it in the app, while a caller holding it is not held when the item inherits the organization's approval policy (an explicit `approvalPolicy: required` still holds it); false means a ready item posts at the next posting run. `voices` is how many voices (profiles) the plan includes (`included`, null for no cap), how many the organization has (`counted`) and the ids of the profiles that sit out because they are past the included count and that the caller can see (`sittingOutProfileIds`); on a plan that grants voices, `voices` is the limit, so do not read `profiles` or `devicesPerSeat` as limits there, whatever they read (0 when the plan does not list those features). `profiles` is the posting profile cap and how many exist; `devicesPerSeat` the computers each seat may publish from. `contentItemsPerDay` is how many content items the organization may create per UTC day, how many it created today (whoever made them) and when the count resets. `mediaPendingPerMember` is the plan's cap on unfinished media uploads per member and how many the caller has, whichever caller started them. A null `limit` means no cap. A caller without the View Plans permission gets 403. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Returns the entitlement summary of the session organization. The\nplan features are read as `getFeaturesByOrganization` reads them:\nonly subscriptions with status `active` or `trialing` entitle, a\nfeature that is not listed is not granted (a cap of 0, never\nunlimited), two subscriptions granting the same feature keep the\nlarger quantity, and a cap quantity of 999999999999 means no cap\n(`limit` null). `publishApprovalRequired` is the answer the content\nitem writes use under an inherited approval policy for a writer\nwithout Decide Content Item Approvals (docs/content-item-contract.md,\ntwo gates): true exactly when the plan has publish approval, whatever\nthe caller's key (it is not computed per caller). A caller holding\nthat key is not held under an inherited policy, but an explicit\n`approvalPolicy` of `required` still holds it. The\ndaily content item limit and the pending media limit are plan\nquantities (`ContentItemsPerDay`, `PendingMediaUploadsPerMember`),\nthe same values the writes enforce, and are answered with the\ncaller's current usage: `contentItemsPerDay.used` counts every\ncontent item the organization created since 00:00 UTC (deleted ones\nincluded, whoever made them), and `mediaPendingPerMember.used` the\ncalling member's `pending` media assets in the organization,\nwhichever caller started them.\nAn `X-Current-Orgid` that is not a UUID answers 400.\n",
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
        "responses": {
          "200": {
            "description": "The entitlement summary of the organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "What the session organization's plan grants, the caps it and the server apply, and how much of each is in use. Computed per request; nothing is stored.",
                  "additionalProperties": false,
                  "required": [
                    "organizationId",
                    "plan",
                    "platforms",
                    "browserAutomation",
                    "scheduler",
                    "publishApprovalRequired",
                    "profiles",
                    "devicesPerSeat",
                    "contentItemsPerDay",
                    "mediaPendingPerMember",
                    "voices"
                  ],
                  "properties": {
                    "organizationId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "The organization the summary describes.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OrganizationID"
                    },
                    "plan": {
                      "type": "object",
                      "nullable": true,
                      "description": "The plan that entitles the organization; null when no active or trialing subscription does.",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "name",
                        "status"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid",
                          "description": "The plan ID.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ID"
                        },
                        "name": {
                          "type": "string",
                          "minLength": 1,
                          "maxLength": 255,
                          "description": "The plan's display name as the provider names it. Not limited to PlanName, which lists only some plans."
                        },
                        "status": {
                          "type": "string",
                          "enum": [
                            "active",
                            "trialing"
                          ],
                          "description": "The status of the subscription that entitles the organization."
                        }
                      }
                    },
                    "platforms": {
                      "type": "array",
                      "description": "The platforms the plan lets the organization publish to. Empty when no subscription entitles it.",
                      "uniqueItems": true,
                      "items": {
                        "x-go-type": "platformv1beta3.Platform",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/platform",
                          "name": "platformv1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Platform Schema",
                        "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first. `x-enumTitles` holds\nthe name each platform is written with for a reader.\n",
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
                      }
                    },
                    "browserAutomation": {
                      "type": "boolean",
                      "description": "Whether the plan lets the organization publish through browser automation."
                    },
                    "scheduler": {
                      "type": "boolean",
                      "description": "Whether the plan lets the organization run scheduled publishes."
                    },
                    "publishApprovalRequired": {
                      "type": "boolean",
                      "description": "Whether the plan has publish approval, so a content item written under an inherited approval policy by a writer without Decide Content Item Approvals lands held, with a pending request a person decides in the app. A plan fact only, not accounting for the caller's key, so a caller holding Decide Content Item Approvals can read true and still not be held under an inherited policy, while an explicit approvalPolicy of required still holds it. True when the plan grants `BlowhornPublishApproval` (quantity above 0); false until a plan does."
                    },
                    "profiles": {
                      "allOf": [
                        {
                          "type": "object",
                          "description": "A cap and how much of it is in use.",
                          "additionalProperties": false,
                          "required": [
                            "limit",
                            "used"
                          ],
                          "properties": {
                            "limit": {
                              "type": "integer",
                              "nullable": true,
                              "minimum": 0,
                              "description": "The cap; null when there is no cap, 0 when nothing is granted."
                            },
                            "used": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "How much is in use now. It can exceed `limit` when the cap was lowered."
                            }
                          }
                        }
                      ],
                      "description": "The plan's `BlowhornProfiles` quantity and how many profiles the organization holds. Not a limit on a plan that grants `BlowhornVoices`; `voices` is the count a client enforces there."
                    },
                    "devicesPerSeat": {
                      "type": "integer",
                      "nullable": true,
                      "minimum": 0,
                      "description": "Computers each seat may publish from; null when the plan sets no cap, 0 when it grants none. Not a limit on a plan that grants `BlowhornVoices`, which does not count computers."
                    },
                    "contentItemsPerDay": {
                      "allOf": [
                        {
                          "type": "object",
                          "description": "A per-UTC-day cap, how much of it is used today, and when the count resets.",
                          "additionalProperties": false,
                          "required": [
                            "limit",
                            "used",
                            "resetsAt"
                          ],
                          "properties": {
                            "limit": {
                              "type": "integer",
                              "nullable": true,
                              "minimum": 0,
                              "description": "The cap per UTC day; null when there is no cap."
                            },
                            "used": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "How much was used since 00:00 UTC today."
                            },
                            "resetsAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "When the count resets, the next 00:00 UTC."
                            }
                          }
                        }
                      ],
                      "description": "The plan's `ContentItemsPerDay` quantity, how many content items the organization created since 00:00 UTC today (deleted ones included, whoever made them) and when the count resets."
                    },
                    "mediaPendingPerMember": {
                      "allOf": [
                        {
                          "type": "object",
                          "description": "A cap and how much of it is in use.",
                          "additionalProperties": false,
                          "required": [
                            "limit",
                            "used"
                          ],
                          "properties": {
                            "limit": {
                              "type": "integer",
                              "nullable": true,
                              "minimum": 0,
                              "description": "The cap; null when there is no cap, 0 when nothing is granted."
                            },
                            "used": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "How much is in use now. It can exceed `limit` when the cap was lowered."
                            }
                          }
                        }
                      ],
                      "description": "The plan's `PendingMediaUploadsPerMember` quantity, and how many unfinished (`pending`) media uploads the calling member holds in the organization, whichever caller started them."
                    },
                    "voices": {
                      "type": "object",
                      "description": "The voices the plan includes and how many the organization uses. A voice is a v1beta3 profile. Profiles past the included count sit out, the ones added last first.",
                      "additionalProperties": false,
                      "required": [
                        "included",
                        "counted",
                        "sittingOutProfileIds"
                      ],
                      "properties": {
                        "included": {
                          "type": "integer",
                          "nullable": true,
                          "minimum": 0,
                          "description": "The plan's `BlowhornVoices` quantity; the unlimited sentinel quantity (999999999999) is served as null, never as the number, and 0 means none is granted."
                        },
                        "counted": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "How many voices the organization has, one per v1beta3 profile."
                        },
                        "sittingOutProfileIds": {
                          "type": "array",
                          "description": "The ids of the profiles that sit out because they are past `included`, limited to profiles the caller can see (the ones `getProfiles` returns to them), so a hidden profile's id is never listed. `counted` is still the organization's total. Empty when every voice fits.",
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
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
    "parameters": {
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
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "PlanPage": {
        "type": "object",
        "description": "Paginated list of plans supported by the system.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "plans"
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
          "plans": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "Plan entity schema.",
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
              },
              "x-go-type": "Plan"
            },
            "description": "Plans returned on the current page."
          }
        }
      },
      "Plan": {
        "type": "object",
        "additionalProperties": false,
        "description": "Plan entity schema.",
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
      "PlanName": {
        "type": "string",
        "description": "Display name of the subscription plan.",
        "x-enum-casing-exempt": true,
        "enum": [
          "Free",
          "Team Designer",
          "Team Operator",
          "Enterprise"
        ]
      },
      "PlanCadence": {
        "type": "string",
        "description": "Billing cadence of the subscription plan.",
        "enum": [
          "none",
          "monthly",
          "annually"
        ]
      },
      "PlanUnit": {
        "type": "string",
        "description": "Unit of consumption the plan charges against.",
        "enum": [
          "user",
          "free"
        ]
      },
      "Currency": {
        "type": "string",
        "description": "Currency code for the plan pricing.",
        "enum": [
          "usd"
        ]
      },
      "EntitlementSummary": {
        "type": "object",
        "description": "What the session organization's plan grants, the caps it and the server apply, and how much of each is in use. Computed per request; nothing is stored.",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "plan",
          "platforms",
          "browserAutomation",
          "scheduler",
          "publishApprovalRequired",
          "profiles",
          "devicesPerSeat",
          "contentItemsPerDay",
          "mediaPendingPerMember",
          "voices"
        ],
        "properties": {
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "The organization the summary describes.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID"
          },
          "plan": {
            "type": "object",
            "nullable": true,
            "description": "The plan that entitles the organization; null when no active or trialing subscription does.",
            "additionalProperties": false,
            "required": [
              "id",
              "name",
              "status"
            ],
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "description": "The plan ID.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ID"
              },
              "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 255,
                "description": "The plan's display name as the provider names it. Not limited to PlanName, which lists only some plans."
              },
              "status": {
                "type": "string",
                "enum": [
                  "active",
                  "trialing"
                ],
                "description": "The status of the subscription that entitles the organization."
              }
            }
          },
          "platforms": {
            "type": "array",
            "description": "The platforms the plan lets the organization publish to. Empty when no subscription entitles it.",
            "uniqueItems": true,
            "items": {
              "x-go-type": "platformv1beta3.Platform",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/platform",
                "name": "platformv1beta3"
              },
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Platform Schema",
              "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first. `x-enumTitles` holds\nthe name each platform is written with for a reader.\n",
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
            }
          },
          "browserAutomation": {
            "type": "boolean",
            "description": "Whether the plan lets the organization publish through browser automation."
          },
          "scheduler": {
            "type": "boolean",
            "description": "Whether the plan lets the organization run scheduled publishes."
          },
          "publishApprovalRequired": {
            "type": "boolean",
            "description": "Whether the plan has publish approval, so a content item written under an inherited approval policy by a writer without Decide Content Item Approvals lands held, with a pending request a person decides in the app. A plan fact only, not accounting for the caller's key, so a caller holding Decide Content Item Approvals can read true and still not be held under an inherited policy, while an explicit approvalPolicy of required still holds it. True when the plan grants `BlowhornPublishApproval` (quantity above 0); false until a plan does."
          },
          "profiles": {
            "allOf": [
              {
                "type": "object",
                "description": "A cap and how much of it is in use.",
                "additionalProperties": false,
                "required": [
                  "limit",
                  "used"
                ],
                "properties": {
                  "limit": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "The cap; null when there is no cap, 0 when nothing is granted."
                  },
                  "used": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "How much is in use now. It can exceed `limit` when the cap was lowered."
                  }
                }
              }
            ],
            "description": "The plan's `BlowhornProfiles` quantity and how many profiles the organization holds. Not a limit on a plan that grants `BlowhornVoices`; `voices` is the count a client enforces there."
          },
          "devicesPerSeat": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "Computers each seat may publish from; null when the plan sets no cap, 0 when it grants none. Not a limit on a plan that grants `BlowhornVoices`, which does not count computers."
          },
          "contentItemsPerDay": {
            "allOf": [
              {
                "type": "object",
                "description": "A per-UTC-day cap, how much of it is used today, and when the count resets.",
                "additionalProperties": false,
                "required": [
                  "limit",
                  "used",
                  "resetsAt"
                ],
                "properties": {
                  "limit": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "The cap per UTC day; null when there is no cap."
                  },
                  "used": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "How much was used since 00:00 UTC today."
                  },
                  "resetsAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "When the count resets, the next 00:00 UTC."
                  }
                }
              }
            ],
            "description": "The plan's `ContentItemsPerDay` quantity, how many content items the organization created since 00:00 UTC today (deleted ones included, whoever made them) and when the count resets."
          },
          "mediaPendingPerMember": {
            "allOf": [
              {
                "type": "object",
                "description": "A cap and how much of it is in use.",
                "additionalProperties": false,
                "required": [
                  "limit",
                  "used"
                ],
                "properties": {
                  "limit": {
                    "type": "integer",
                    "nullable": true,
                    "minimum": 0,
                    "description": "The cap; null when there is no cap, 0 when nothing is granted."
                  },
                  "used": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "How much is in use now. It can exceed `limit` when the cap was lowered."
                  }
                }
              }
            ],
            "description": "The plan's `PendingMediaUploadsPerMember` quantity, and how many unfinished (`pending`) media uploads the calling member holds in the organization, whichever caller started them."
          },
          "voices": {
            "type": "object",
            "description": "The voices the plan includes and how many the organization uses. A voice is a v1beta3 profile. Profiles past the included count sit out, the ones added last first.",
            "additionalProperties": false,
            "required": [
              "included",
              "counted",
              "sittingOutProfileIds"
            ],
            "properties": {
              "included": {
                "type": "integer",
                "nullable": true,
                "minimum": 0,
                "description": "The plan's `BlowhornVoices` quantity; the unlimited sentinel quantity (999999999999) is served as null, never as the number, and 0 means none is granted."
              },
              "counted": {
                "type": "integer",
                "minimum": 0,
                "description": "How many voices the organization has, one per v1beta3 profile."
              },
              "sittingOutProfileIds": {
                "type": "array",
                "description": "The ids of the profiles that sit out because they are past `included`, limited to profiles the caller can see (the ones `getProfiles` returns to them), so a hidden profile's id is never listed. `counted` is still the organization's total. Empty when every voice fits.",
                "uniqueItems": true,
                "items": {
                  "type": "string",
                  "format": "uuid",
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
      "EntitlementVoices": {
        "type": "object",
        "description": "The voices the plan includes and how many the organization uses. A voice is a v1beta3 profile. Profiles past the included count sit out, the ones added last first.",
        "additionalProperties": false,
        "required": [
          "included",
          "counted",
          "sittingOutProfileIds"
        ],
        "properties": {
          "included": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The plan's `BlowhornVoices` quantity; the unlimited sentinel quantity (999999999999) is served as null, never as the number, and 0 means none is granted."
          },
          "counted": {
            "type": "integer",
            "minimum": 0,
            "description": "How many voices the organization has, one per v1beta3 profile."
          },
          "sittingOutProfileIds": {
            "type": "array",
            "description": "The ids of the profiles that sit out because they are past `included`, limited to profiles the caller can see (the ones `getProfiles` returns to them), so a hidden profile's id is never listed. `counted` is still the organization's total. Empty when every voice fits.",
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            }
          }
        }
      },
      "EntitlementPlan": {
        "type": "object",
        "nullable": true,
        "description": "The plan that entitles the organization; null when no active or trialing subscription does.",
        "additionalProperties": false,
        "required": [
          "id",
          "name",
          "status"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "The plan ID.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ID"
          },
          "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "The plan's display name as the provider names it. Not limited to PlanName, which lists only some plans."
          },
          "status": {
            "type": "string",
            "enum": [
              "active",
              "trialing"
            ],
            "description": "The status of the subscription that entitles the organization."
          }
        }
      },
      "EntitlementUsage": {
        "type": "object",
        "description": "A cap and how much of it is in use.",
        "additionalProperties": false,
        "required": [
          "limit",
          "used"
        ],
        "properties": {
          "limit": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The cap; null when there is no cap, 0 when nothing is granted."
          },
          "used": {
            "type": "integer",
            "minimum": 0,
            "description": "How much is in use now. It can exceed `limit` when the cap was lowered."
          }
        }
      },
      "EntitlementDailyUsage": {
        "type": "object",
        "description": "A per-UTC-day cap, how much of it is used today, and when the count resets.",
        "additionalProperties": false,
        "required": [
          "limit",
          "used",
          "resetsAt"
        ],
        "properties": {
          "limit": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The cap per UTC day; null when there is no cap."
          },
          "used": {
            "type": "integer",
            "minimum": 0,
            "description": "How much was used since 00:00 UTC today."
          },
          "resetsAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the count resets, the next 00:00 UTC."
          }
        }
      }
    }
  }
};

export default PlanSchema;
