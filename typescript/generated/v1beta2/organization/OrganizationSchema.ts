/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const OrganizationSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Organization",
    "description": "OpenAPI schema for organization management in Meshery Cloud.",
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
  "tags": [
    {
      "name": "Organizations",
      "description": "Operations related to organization management"
    }
  ],
  "paths": {
    "/api/identity/orgs": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Read organizations",
        "description": "Returns organizations for the current user. `all` widens the list to every organization of the deployment and needs View All Organizations; without it the call answers 403. The list does not depend on an acting organization: `X-Current-Orgid` is accepted and does not narrow it. An `X-Current-Orgid` that is not a UUID answers 400.",
        "operationId": "getOrgs",
        "x-mcp": {
          "expose": true,
          "title": "List my organizations",
          "scope": "account:read",
          "outputSchema": "#/components/schemas/OrganizationSummaryPage",
          "description": "Read-only. Returns a page of the organizations the caller is a live member of, each with its `id`, `name` and `description` only. Use an `id` as the `organizationId` argument of another tool to act in that organization, and ask the person which one they mean when more than one could fit. The list does not depend on the organization a call acts in. `search` matches the name. Never send `all`: it lists organizations the caller is not a member of, needs a key no scope carries, and answers 403. An `X-Current-Orgid` that is not a UUID answers 400."
        },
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
          },
          {
            "name": "page",
            "in": "query",
            "description": "Zero-based index of the result page to return.",
            "schema": {
              "type": "integer",
              "minimum": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Maximum number of items returned on each page.",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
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
            "name": "all",
            "in": "query",
            "description": "Get all possible entries",
            "schema": {
              "type": "boolean"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Organizations response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of organizations.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "organizations": {
                      "type": "array",
                      "description": "Organizations in this page.",
                      "items": {
                        "type": "object",
                        "description": "Organization listing record used in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "description": "Organization ID.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "owner": {
                            "description": "Display name of the organization owner.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "x-go-type": "OrgMetadata",
                            "type": "object",
                            "description": "Free-form metadata associated with an organization, including preferences.",
                            "required": [
                              "preferences"
                            ],
                            "properties": {
                              "preferences": {
                                "x-go-type": "Preferences",
                                "type": "object",
                                "description": "Organization-level user experience preferences.",
                                "required": [
                                  "theme",
                                  "dashboard"
                                ],
                                "properties": {
                                  "theme": {
                                    "x-go-type": "Theme",
                                    "type": "object",
                                    "description": "UI theme configured for an organization.",
                                    "required": [
                                      "id",
                                      "logo"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Theme identifier.",
                                        "format": "uuid",
                                        "maxLength": 36
                                      },
                                      "logo": {
                                        "x-go-type": "Logo",
                                        "type": "object",
                                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                                        "required": [
                                          "desktopView",
                                          "mobileView",
                                          "darkDesktopView",
                                          "darkMobileView"
                                        ],
                                        "properties": {
                                          "desktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "mobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkDesktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkMobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "vars": {
                                        "type": "object",
                                        "additionalProperties": true,
                                        "description": "Arbitrary theme variables keyed by name."
                                      }
                                    }
                                  },
                                  "dashboard": {
                                    "x-go-type": "DashboardPrefs",
                                    "type": "object",
                                    "description": "Preferences specific to dashboard behavior.",
                                    "additionalProperties": true
                                  },
                                  "authBranding": {
                                    "x-go-type": "AuthBranding",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "carousel": {
                                        "type": "array",
                                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single slide in the auth-page feature carousel.",
                                          "required": [
                                            "imageUrl",
                                            "title",
                                            "description"
                                          ],
                                          "properties": {
                                            "imageUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "maxLength": 2048,
                                              "description": "URL of the slide image asset.",
                                              "x-go-name": "ImageURL"
                                            },
                                            "title": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "Slide title."
                                            },
                                            "description": {
                                              "type": "string",
                                              "maxLength": 2048,
                                              "description": "Slide description text."
                                            }
                                          }
                                        }
                                      },
                                      "faqs": {
                                        "type": "array",
                                        "description": "FAQ entries rendered on the auth pages.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single question/answer pair for the auth-page FAQ section.",
                                          "required": [
                                            "question",
                                            "answer"
                                          ],
                                          "properties": {
                                            "question": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "The question text."
                                            },
                                            "answer": {
                                              "type": "string",
                                              "maxLength": 5000,
                                              "description": "The answer text."
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "links": {
                                    "x-go-type": "Links",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "termsOfService": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Terms of Service page."
                                      },
                                      "privacy": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Privacy Policy page."
                                      },
                                      "support": {
                                        "type": "object",
                                        "additionalProperties": {
                                          "type": "string",
                                          "maxLength": 2048
                                        },
                                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                                      },
                                      "social": {
                                        "x-go-type": "Social",
                                        "type": "object",
                                        "x-internal": [
                                          "cloud"
                                        ],
                                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                                        "properties": {
                                          "linkedin": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's LinkedIn profile.",
                                            "x-go-name": "LinkedIn"
                                          },
                                          "x": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's X (formerly Twitter) profile.",
                                            "x-go-name": "X"
                                          },
                                          "youtube": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's YouTube channel.",
                                            "x-go-name": "YouTube"
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "showAuthCarousel": {
                                    "type": "boolean",
                                    "default": true,
                                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                                  },
                                  "schedulePause": {
                                    "x-go-type": "SchedulePause",
                                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "properties": {
                                      "paused": {
                                        "type": "boolean",
                                        "description": "Whether every schedule in the organization is paused."
                                      },
                                      "reason": {
                                        "type": "string",
                                        "maxLength": 1000,
                                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                                      },
                                      "pausedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      },
                                      "pausedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      }
                                    }
                                  },
                                  "riskDefaults": {
                                    "x-go-type": "RiskDefaults",
                                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "platforms"
                                    ],
                                    "properties": {
                                      "platforms": {
                                        "x-go-type": "RiskDefaultsPlatforms",
                                        "type": "object",
                                        "additionalProperties": false,
                                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                                        "properties": {
                                          "linkedin": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "x": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "bluesky": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "reddit": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "hn": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "slack": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "github": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          }
                                        }
                                      },
                                      "updatedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the map last changed. Server-managed."
                                      },
                                      "updatedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that last changed the map. Server-managed."
                                      }
                                    }
                                  },
                                  "hostedRuns": {
                                    "x-go-type": "HostedRunsPreference",
                                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "enabled"
                                    ],
                                    "properties": {
                                      "enabled": {
                                        "type": "boolean",
                                        "default": true,
                                        "description": "Whether hosted runners may run the organization's schedules."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the organization was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "204": {
            "description": "No content"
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
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Create an organization",
        "description": "Creates a new organization.",
        "operationId": "createOrg",
        "requestBody": {
          "description": "Body for creating or updating an organization",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating or updating an organization. Contains only client-settable fields.",
                "properties": {
                  "name": {
                    "description": "Name of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "country": {
                    "description": "Country of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "region": {
                    "description": "Region of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "description": {
                    "description": "Description of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "notifyOrgUpdate": {
                    "type": "boolean",
                    "description": "Indicates whether organization members should be notified of this update."
                  },
                  "preferences": {
                    "description": "Organization-level user experience preferences.",
                    "type": "object",
                    "required": [
                      "theme",
                      "dashboard"
                    ],
                    "properties": {
                      "theme": {
                        "x-go-type": "Theme",
                        "type": "object",
                        "description": "UI theme configured for an organization.",
                        "required": [
                          "id",
                          "logo"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Theme identifier.",
                            "format": "uuid",
                            "maxLength": 36
                          },
                          "logo": {
                            "x-go-type": "Logo",
                            "type": "object",
                            "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                            "required": [
                              "desktopView",
                              "mobileView",
                              "darkDesktopView",
                              "darkMobileView"
                            ],
                            "properties": {
                              "desktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "mobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkDesktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkMobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              }
                            }
                          },
                          "vars": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "Arbitrary theme variables keyed by name."
                          }
                        }
                      },
                      "dashboard": {
                        "x-go-type": "DashboardPrefs",
                        "type": "object",
                        "description": "Preferences specific to dashboard behavior.",
                        "additionalProperties": true
                      },
                      "authBranding": {
                        "x-go-type": "AuthBranding",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "carousel": {
                            "type": "array",
                            "description": "Ordered slides rendered in the auth-page feature carousel.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single slide in the auth-page feature carousel.",
                              "required": [
                                "imageUrl",
                                "title",
                                "description"
                              ],
                              "properties": {
                                "imageUrl": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the slide image asset.",
                                  "x-go-name": "ImageURL"
                                },
                                "title": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "Slide title."
                                },
                                "description": {
                                  "type": "string",
                                  "maxLength": 2048,
                                  "description": "Slide description text."
                                }
                              }
                            }
                          },
                          "faqs": {
                            "type": "array",
                            "description": "FAQ entries rendered on the auth pages.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single question/answer pair for the auth-page FAQ section.",
                              "required": [
                                "question",
                                "answer"
                              ],
                              "properties": {
                                "question": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "The question text."
                                },
                                "answer": {
                                  "type": "string",
                                  "maxLength": 5000,
                                  "description": "The answer text."
                                }
                              }
                            }
                          }
                        }
                      },
                      "links": {
                        "x-go-type": "Links",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "termsOfService": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Terms of Service page."
                          },
                          "privacy": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Privacy Policy page."
                          },
                          "support": {
                            "type": "object",
                            "additionalProperties": {
                              "type": "string",
                              "maxLength": 2048
                            },
                            "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                          },
                          "social": {
                            "x-go-type": "Social",
                            "type": "object",
                            "x-internal": [
                              "cloud"
                            ],
                            "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                            "properties": {
                              "linkedin": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's LinkedIn profile.",
                                "x-go-name": "LinkedIn"
                              },
                              "x": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's X (formerly Twitter) profile.",
                                "x-go-name": "X"
                              },
                              "youtube": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's YouTube channel.",
                                "x-go-name": "YouTube"
                              }
                            }
                          }
                        }
                      },
                      "showAuthCarousel": {
                        "type": "boolean",
                        "default": true,
                        "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                      },
                      "schedulePause": {
                        "x-go-type": "SchedulePausePayload",
                        "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "paused"
                        ],
                        "properties": {
                          "paused": {
                            "type": "boolean",
                            "description": "Whether every schedule in the organization is paused."
                          },
                          "reason": {
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Reason given for the pause. Cleared when the pause is lifted."
                          }
                        }
                      },
                      "riskDefaults": {
                        "x-go-type": "RiskDefaultsPayload",
                        "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "platforms"
                        ],
                        "properties": {
                          "platforms": {
                            "x-go-type": "RiskDefaultsPlatforms",
                            "type": "object",
                            "additionalProperties": false,
                            "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                            "properties": {
                              "linkedin": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "x": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "bluesky": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "reddit": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "hn": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "slack": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "github": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              }
                            }
                          }
                        }
                      },
                      "hostedRuns": {
                        "x-go-type": "HostedRunsPreference",
                        "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "enabled"
                        ],
                        "properties": {
                          "enabled": {
                            "type": "boolean",
                            "default": true,
                            "description": "Whether hosted runners may run the organization's schedules."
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
        "responses": {
          "201": {
            "description": "Single-organization page response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Single-organization wrapper used by current meshery-cloud organization handlers.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "organizations": {
                      "type": "array",
                      "description": "Organizations returned in this single-item page wrapper.",
                      "maxItems": 1,
                      "items": {
                        "type": "object",
                        "description": "Organization listing record used in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "description": "Organization ID.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "owner": {
                            "description": "Display name of the organization owner.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "x-go-type": "OrgMetadata",
                            "type": "object",
                            "description": "Free-form metadata associated with an organization, including preferences.",
                            "required": [
                              "preferences"
                            ],
                            "properties": {
                              "preferences": {
                                "x-go-type": "Preferences",
                                "type": "object",
                                "description": "Organization-level user experience preferences.",
                                "required": [
                                  "theme",
                                  "dashboard"
                                ],
                                "properties": {
                                  "theme": {
                                    "x-go-type": "Theme",
                                    "type": "object",
                                    "description": "UI theme configured for an organization.",
                                    "required": [
                                      "id",
                                      "logo"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Theme identifier.",
                                        "format": "uuid",
                                        "maxLength": 36
                                      },
                                      "logo": {
                                        "x-go-type": "Logo",
                                        "type": "object",
                                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                                        "required": [
                                          "desktopView",
                                          "mobileView",
                                          "darkDesktopView",
                                          "darkMobileView"
                                        ],
                                        "properties": {
                                          "desktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "mobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkDesktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkMobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "vars": {
                                        "type": "object",
                                        "additionalProperties": true,
                                        "description": "Arbitrary theme variables keyed by name."
                                      }
                                    }
                                  },
                                  "dashboard": {
                                    "x-go-type": "DashboardPrefs",
                                    "type": "object",
                                    "description": "Preferences specific to dashboard behavior.",
                                    "additionalProperties": true
                                  },
                                  "authBranding": {
                                    "x-go-type": "AuthBranding",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "carousel": {
                                        "type": "array",
                                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single slide in the auth-page feature carousel.",
                                          "required": [
                                            "imageUrl",
                                            "title",
                                            "description"
                                          ],
                                          "properties": {
                                            "imageUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "maxLength": 2048,
                                              "description": "URL of the slide image asset.",
                                              "x-go-name": "ImageURL"
                                            },
                                            "title": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "Slide title."
                                            },
                                            "description": {
                                              "type": "string",
                                              "maxLength": 2048,
                                              "description": "Slide description text."
                                            }
                                          }
                                        }
                                      },
                                      "faqs": {
                                        "type": "array",
                                        "description": "FAQ entries rendered on the auth pages.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single question/answer pair for the auth-page FAQ section.",
                                          "required": [
                                            "question",
                                            "answer"
                                          ],
                                          "properties": {
                                            "question": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "The question text."
                                            },
                                            "answer": {
                                              "type": "string",
                                              "maxLength": 5000,
                                              "description": "The answer text."
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "links": {
                                    "x-go-type": "Links",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "termsOfService": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Terms of Service page."
                                      },
                                      "privacy": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Privacy Policy page."
                                      },
                                      "support": {
                                        "type": "object",
                                        "additionalProperties": {
                                          "type": "string",
                                          "maxLength": 2048
                                        },
                                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                                      },
                                      "social": {
                                        "x-go-type": "Social",
                                        "type": "object",
                                        "x-internal": [
                                          "cloud"
                                        ],
                                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                                        "properties": {
                                          "linkedin": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's LinkedIn profile.",
                                            "x-go-name": "LinkedIn"
                                          },
                                          "x": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's X (formerly Twitter) profile.",
                                            "x-go-name": "X"
                                          },
                                          "youtube": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's YouTube channel.",
                                            "x-go-name": "YouTube"
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "showAuthCarousel": {
                                    "type": "boolean",
                                    "default": true,
                                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                                  },
                                  "schedulePause": {
                                    "x-go-type": "SchedulePause",
                                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "properties": {
                                      "paused": {
                                        "type": "boolean",
                                        "description": "Whether every schedule in the organization is paused."
                                      },
                                      "reason": {
                                        "type": "string",
                                        "maxLength": 1000,
                                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                                      },
                                      "pausedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      },
                                      "pausedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      }
                                    }
                                  },
                                  "riskDefaults": {
                                    "x-go-type": "RiskDefaults",
                                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "platforms"
                                    ],
                                    "properties": {
                                      "platforms": {
                                        "x-go-type": "RiskDefaultsPlatforms",
                                        "type": "object",
                                        "additionalProperties": false,
                                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                                        "properties": {
                                          "linkedin": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "x": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "bluesky": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "reddit": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "hn": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "slack": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "github": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          }
                                        }
                                      },
                                      "updatedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the map last changed. Server-managed."
                                      },
                                      "updatedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that last changed the map. Server-managed."
                                      }
                                    }
                                  },
                                  "hostedRuns": {
                                    "x-go-type": "HostedRunsPreference",
                                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "enabled"
                                    ],
                                    "properties": {
                                      "enabled": {
                                        "type": "boolean",
                                        "default": true,
                                        "description": "Whether hosted runners may run the organization's schedules."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the organization was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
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
    "/api/identity/orgs/by-domain": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "summary": "Get organization by domain",
        "description": "Unauthenticated lookup. Servers MUST omit `preferences.schedulePause` and `preferences.riskDefaults` from this response; both are read through getOrgPreferences.",
        "operationId": "getOrgByDomain",
        "parameters": [
          {
            "name": "domain",
            "in": "query",
            "required": true,
            "description": "Domain name of the organization to look up.",
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Organization response",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/organization.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "An organization in Meshery Cloud. Organizations are the top-level tenancy boundary and own teams, workspaces, environments, designs, and other resources. Learn more at https://docs.meshery.io/concepts/logical/organizations",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "name",
                    "country",
                    "region",
                    "description",
                    "owner",
                    "metadata",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Organization ID.",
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
                      "description": "Name of the organization.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      }
                    },
                    "country": {
                      "type": "string",
                      "description": "Country of the organization.",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "country",
                        "json": "country"
                      }
                    },
                    "region": {
                      "type": "string",
                      "description": "Region of the organization.",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "region",
                        "json": "region"
                      }
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the organization.",
                      "maxLength": 5000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description"
                      }
                    },
                    "owner": {
                      "description": "Owner user ID of the organization.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Free-form metadata associated with the organization, including preferences.",
                      "x-go-type": "OrgMetadata",
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "domain": {
                      "type": "string",
                      "nullable": true,
                      "description": "Domain of the organization.",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "domain",
                        "json": "domain,omitempty"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the organization was created.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "time.Time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      }
                    },
                    "updatedAt": {
                      "description": "Timestamp when the organization was last updated.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "time.Time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      }
                    },
                    "deletedAt": {
                      "description": "Timestamp when the organization was soft-deleted. Null while the organization is active.",
                      "type": "string",
                      "format": "date-time",
                      "x-go-type": "core.NullTime",
                      "x-go-name": "DeletedAt",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      }
                    }
                  }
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
            "description": "Organization not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/identity/orgs/{orgId}": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Read an organization",
        "description": "Returns the organization in the single-item page wrapper currently emitted by meshery-cloud.",
        "operationId": "getOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Single-organization page response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Single-organization wrapper used by current meshery-cloud organization handlers.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "organizations": {
                      "type": "array",
                      "description": "Organizations returned in this single-item page wrapper.",
                      "maxItems": 1,
                      "items": {
                        "type": "object",
                        "description": "Organization listing record used in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "description": "Organization ID.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "owner": {
                            "description": "Display name of the organization owner.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "x-go-type": "OrgMetadata",
                            "type": "object",
                            "description": "Free-form metadata associated with an organization, including preferences.",
                            "required": [
                              "preferences"
                            ],
                            "properties": {
                              "preferences": {
                                "x-go-type": "Preferences",
                                "type": "object",
                                "description": "Organization-level user experience preferences.",
                                "required": [
                                  "theme",
                                  "dashboard"
                                ],
                                "properties": {
                                  "theme": {
                                    "x-go-type": "Theme",
                                    "type": "object",
                                    "description": "UI theme configured for an organization.",
                                    "required": [
                                      "id",
                                      "logo"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Theme identifier.",
                                        "format": "uuid",
                                        "maxLength": 36
                                      },
                                      "logo": {
                                        "x-go-type": "Logo",
                                        "type": "object",
                                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                                        "required": [
                                          "desktopView",
                                          "mobileView",
                                          "darkDesktopView",
                                          "darkMobileView"
                                        ],
                                        "properties": {
                                          "desktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "mobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkDesktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkMobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "vars": {
                                        "type": "object",
                                        "additionalProperties": true,
                                        "description": "Arbitrary theme variables keyed by name."
                                      }
                                    }
                                  },
                                  "dashboard": {
                                    "x-go-type": "DashboardPrefs",
                                    "type": "object",
                                    "description": "Preferences specific to dashboard behavior.",
                                    "additionalProperties": true
                                  },
                                  "authBranding": {
                                    "x-go-type": "AuthBranding",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "carousel": {
                                        "type": "array",
                                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single slide in the auth-page feature carousel.",
                                          "required": [
                                            "imageUrl",
                                            "title",
                                            "description"
                                          ],
                                          "properties": {
                                            "imageUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "maxLength": 2048,
                                              "description": "URL of the slide image asset.",
                                              "x-go-name": "ImageURL"
                                            },
                                            "title": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "Slide title."
                                            },
                                            "description": {
                                              "type": "string",
                                              "maxLength": 2048,
                                              "description": "Slide description text."
                                            }
                                          }
                                        }
                                      },
                                      "faqs": {
                                        "type": "array",
                                        "description": "FAQ entries rendered on the auth pages.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single question/answer pair for the auth-page FAQ section.",
                                          "required": [
                                            "question",
                                            "answer"
                                          ],
                                          "properties": {
                                            "question": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "The question text."
                                            },
                                            "answer": {
                                              "type": "string",
                                              "maxLength": 5000,
                                              "description": "The answer text."
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "links": {
                                    "x-go-type": "Links",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "termsOfService": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Terms of Service page."
                                      },
                                      "privacy": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Privacy Policy page."
                                      },
                                      "support": {
                                        "type": "object",
                                        "additionalProperties": {
                                          "type": "string",
                                          "maxLength": 2048
                                        },
                                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                                      },
                                      "social": {
                                        "x-go-type": "Social",
                                        "type": "object",
                                        "x-internal": [
                                          "cloud"
                                        ],
                                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                                        "properties": {
                                          "linkedin": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's LinkedIn profile.",
                                            "x-go-name": "LinkedIn"
                                          },
                                          "x": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's X (formerly Twitter) profile.",
                                            "x-go-name": "X"
                                          },
                                          "youtube": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's YouTube channel.",
                                            "x-go-name": "YouTube"
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "showAuthCarousel": {
                                    "type": "boolean",
                                    "default": true,
                                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                                  },
                                  "schedulePause": {
                                    "x-go-type": "SchedulePause",
                                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "properties": {
                                      "paused": {
                                        "type": "boolean",
                                        "description": "Whether every schedule in the organization is paused."
                                      },
                                      "reason": {
                                        "type": "string",
                                        "maxLength": 1000,
                                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                                      },
                                      "pausedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      },
                                      "pausedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      }
                                    }
                                  },
                                  "riskDefaults": {
                                    "x-go-type": "RiskDefaults",
                                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "platforms"
                                    ],
                                    "properties": {
                                      "platforms": {
                                        "x-go-type": "RiskDefaultsPlatforms",
                                        "type": "object",
                                        "additionalProperties": false,
                                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                                        "properties": {
                                          "linkedin": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "x": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "bluesky": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "reddit": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "hn": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "slack": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "github": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          }
                                        }
                                      },
                                      "updatedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the map last changed. Server-managed."
                                      },
                                      "updatedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that last changed the map. Server-managed."
                                      }
                                    }
                                  },
                                  "hostedRuns": {
                                    "x-go-type": "HostedRunsPreference",
                                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "enabled"
                                    ],
                                    "properties": {
                                      "enabled": {
                                        "type": "boolean",
                                        "default": true,
                                        "description": "Whether hosted runners may run the organization's schedules."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the organization was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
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
          }
        }
      },
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Delete an organization",
        "description": "Soft-deletes the organization. An organization that still has live child organizations is not deleted: the request is refused with 409 and nothing changes. Children are neither reparented nor cascade-deleted; delete or leave them first.",
        "operationId": "deleteOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Organization deleted"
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
            "description": "Conflict - the organization still has live child organizations, so it was not deleted"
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
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Update an organization",
        "description": "Updates the organization. Changing `preferences.schedulePause` or `preferences.riskDefaults` or `preferences.hostedRuns` is restricted to organization admins (otherwise 403); omitting any keeps its current value unchanged.",
        "operationId": "updateOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "requestBody": {
          "description": "Body for creating or updating an organization",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating or updating an organization. Contains only client-settable fields.",
                "properties": {
                  "name": {
                    "description": "Name of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "country": {
                    "description": "Country of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "region": {
                    "description": "Region of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "description": {
                    "description": "Description of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "notifyOrgUpdate": {
                    "type": "boolean",
                    "description": "Indicates whether organization members should be notified of this update."
                  },
                  "preferences": {
                    "description": "Organization-level user experience preferences.",
                    "type": "object",
                    "required": [
                      "theme",
                      "dashboard"
                    ],
                    "properties": {
                      "theme": {
                        "x-go-type": "Theme",
                        "type": "object",
                        "description": "UI theme configured for an organization.",
                        "required": [
                          "id",
                          "logo"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Theme identifier.",
                            "format": "uuid",
                            "maxLength": 36
                          },
                          "logo": {
                            "x-go-type": "Logo",
                            "type": "object",
                            "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                            "required": [
                              "desktopView",
                              "mobileView",
                              "darkDesktopView",
                              "darkMobileView"
                            ],
                            "properties": {
                              "desktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "mobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkDesktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkMobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              }
                            }
                          },
                          "vars": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "Arbitrary theme variables keyed by name."
                          }
                        }
                      },
                      "dashboard": {
                        "x-go-type": "DashboardPrefs",
                        "type": "object",
                        "description": "Preferences specific to dashboard behavior.",
                        "additionalProperties": true
                      },
                      "authBranding": {
                        "x-go-type": "AuthBranding",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "carousel": {
                            "type": "array",
                            "description": "Ordered slides rendered in the auth-page feature carousel.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single slide in the auth-page feature carousel.",
                              "required": [
                                "imageUrl",
                                "title",
                                "description"
                              ],
                              "properties": {
                                "imageUrl": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the slide image asset.",
                                  "x-go-name": "ImageURL"
                                },
                                "title": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "Slide title."
                                },
                                "description": {
                                  "type": "string",
                                  "maxLength": 2048,
                                  "description": "Slide description text."
                                }
                              }
                            }
                          },
                          "faqs": {
                            "type": "array",
                            "description": "FAQ entries rendered on the auth pages.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single question/answer pair for the auth-page FAQ section.",
                              "required": [
                                "question",
                                "answer"
                              ],
                              "properties": {
                                "question": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "The question text."
                                },
                                "answer": {
                                  "type": "string",
                                  "maxLength": 5000,
                                  "description": "The answer text."
                                }
                              }
                            }
                          }
                        }
                      },
                      "links": {
                        "x-go-type": "Links",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "termsOfService": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Terms of Service page."
                          },
                          "privacy": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Privacy Policy page."
                          },
                          "support": {
                            "type": "object",
                            "additionalProperties": {
                              "type": "string",
                              "maxLength": 2048
                            },
                            "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                          },
                          "social": {
                            "x-go-type": "Social",
                            "type": "object",
                            "x-internal": [
                              "cloud"
                            ],
                            "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                            "properties": {
                              "linkedin": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's LinkedIn profile.",
                                "x-go-name": "LinkedIn"
                              },
                              "x": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's X (formerly Twitter) profile.",
                                "x-go-name": "X"
                              },
                              "youtube": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's YouTube channel.",
                                "x-go-name": "YouTube"
                              }
                            }
                          }
                        }
                      },
                      "showAuthCarousel": {
                        "type": "boolean",
                        "default": true,
                        "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                      },
                      "schedulePause": {
                        "x-go-type": "SchedulePausePayload",
                        "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "paused"
                        ],
                        "properties": {
                          "paused": {
                            "type": "boolean",
                            "description": "Whether every schedule in the organization is paused."
                          },
                          "reason": {
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Reason given for the pause. Cleared when the pause is lifted."
                          }
                        }
                      },
                      "riskDefaults": {
                        "x-go-type": "RiskDefaultsPayload",
                        "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "platforms"
                        ],
                        "properties": {
                          "platforms": {
                            "x-go-type": "RiskDefaultsPlatforms",
                            "type": "object",
                            "additionalProperties": false,
                            "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                            "properties": {
                              "linkedin": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "x": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "bluesky": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "reddit": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "hn": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "slack": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "github": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              }
                            }
                          }
                        }
                      },
                      "hostedRuns": {
                        "x-go-type": "HostedRunsPreference",
                        "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "enabled"
                        ],
                        "properties": {
                          "enabled": {
                            "type": "boolean",
                            "default": true,
                            "description": "Whether hosted runners may run the organization's schedules."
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
        "responses": {
          "200": {
            "description": "Single-organization page response for the updated organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Single-organization wrapper used by current meshery-cloud organization handlers.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "organizations": {
                      "type": "array",
                      "description": "Organizations returned in this single-item page wrapper.",
                      "maxItems": 1,
                      "items": {
                        "type": "object",
                        "description": "Organization listing record used in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "description": "Organization ID.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "owner": {
                            "description": "Display name of the organization owner.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "x-go-type": "OrgMetadata",
                            "type": "object",
                            "description": "Free-form metadata associated with an organization, including preferences.",
                            "required": [
                              "preferences"
                            ],
                            "properties": {
                              "preferences": {
                                "x-go-type": "Preferences",
                                "type": "object",
                                "description": "Organization-level user experience preferences.",
                                "required": [
                                  "theme",
                                  "dashboard"
                                ],
                                "properties": {
                                  "theme": {
                                    "x-go-type": "Theme",
                                    "type": "object",
                                    "description": "UI theme configured for an organization.",
                                    "required": [
                                      "id",
                                      "logo"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Theme identifier.",
                                        "format": "uuid",
                                        "maxLength": 36
                                      },
                                      "logo": {
                                        "x-go-type": "Logo",
                                        "type": "object",
                                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                                        "required": [
                                          "desktopView",
                                          "mobileView",
                                          "darkDesktopView",
                                          "darkMobileView"
                                        ],
                                        "properties": {
                                          "desktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "mobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkDesktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkMobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "vars": {
                                        "type": "object",
                                        "additionalProperties": true,
                                        "description": "Arbitrary theme variables keyed by name."
                                      }
                                    }
                                  },
                                  "dashboard": {
                                    "x-go-type": "DashboardPrefs",
                                    "type": "object",
                                    "description": "Preferences specific to dashboard behavior.",
                                    "additionalProperties": true
                                  },
                                  "authBranding": {
                                    "x-go-type": "AuthBranding",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "carousel": {
                                        "type": "array",
                                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single slide in the auth-page feature carousel.",
                                          "required": [
                                            "imageUrl",
                                            "title",
                                            "description"
                                          ],
                                          "properties": {
                                            "imageUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "maxLength": 2048,
                                              "description": "URL of the slide image asset.",
                                              "x-go-name": "ImageURL"
                                            },
                                            "title": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "Slide title."
                                            },
                                            "description": {
                                              "type": "string",
                                              "maxLength": 2048,
                                              "description": "Slide description text."
                                            }
                                          }
                                        }
                                      },
                                      "faqs": {
                                        "type": "array",
                                        "description": "FAQ entries rendered on the auth pages.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single question/answer pair for the auth-page FAQ section.",
                                          "required": [
                                            "question",
                                            "answer"
                                          ],
                                          "properties": {
                                            "question": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "The question text."
                                            },
                                            "answer": {
                                              "type": "string",
                                              "maxLength": 5000,
                                              "description": "The answer text."
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "links": {
                                    "x-go-type": "Links",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "termsOfService": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Terms of Service page."
                                      },
                                      "privacy": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Privacy Policy page."
                                      },
                                      "support": {
                                        "type": "object",
                                        "additionalProperties": {
                                          "type": "string",
                                          "maxLength": 2048
                                        },
                                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                                      },
                                      "social": {
                                        "x-go-type": "Social",
                                        "type": "object",
                                        "x-internal": [
                                          "cloud"
                                        ],
                                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                                        "properties": {
                                          "linkedin": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's LinkedIn profile.",
                                            "x-go-name": "LinkedIn"
                                          },
                                          "x": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's X (formerly Twitter) profile.",
                                            "x-go-name": "X"
                                          },
                                          "youtube": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's YouTube channel.",
                                            "x-go-name": "YouTube"
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "showAuthCarousel": {
                                    "type": "boolean",
                                    "default": true,
                                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                                  },
                                  "schedulePause": {
                                    "x-go-type": "SchedulePause",
                                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "properties": {
                                      "paused": {
                                        "type": "boolean",
                                        "description": "Whether every schedule in the organization is paused."
                                      },
                                      "reason": {
                                        "type": "string",
                                        "maxLength": 1000,
                                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                                      },
                                      "pausedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      },
                                      "pausedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      }
                                    }
                                  },
                                  "riskDefaults": {
                                    "x-go-type": "RiskDefaults",
                                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "platforms"
                                    ],
                                    "properties": {
                                      "platforms": {
                                        "x-go-type": "RiskDefaultsPlatforms",
                                        "type": "object",
                                        "additionalProperties": false,
                                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                                        "properties": {
                                          "linkedin": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "x": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "bluesky": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "reddit": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "hn": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "slack": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "github": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          }
                                        }
                                      },
                                      "updatedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the map last changed. Server-managed."
                                      },
                                      "updatedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that last changed the map. Server-managed."
                                      }
                                    }
                                  },
                                  "hostedRuns": {
                                    "x-go-type": "HostedRunsPreference",
                                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "enabled"
                                    ],
                                    "properties": {
                                      "enabled": {
                                        "type": "boolean",
                                        "default": true,
                                        "description": "Whether hosted runners may run the organization's schedules."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the organization was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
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
      }
    },
    "/api/identity/orgs/{orgId}/children": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Read the direct child organizations of an organization",
        "description": "Returns the live organizations whose parent is the organization named by orgId, as the ChildOrganization projection. Only direct children are returned; the hierarchy has no depth limit, and a listed child may itself be a parent, but this operation never walks grandchildren or ancestors. Authorization is the View Organizations permission key evaluated in the parent (orgId); a caller without it receives 403 before any lookup, and a parent the caller may see but that has no children is a 200 with an empty page. The Provider Organization is never a parent, so it has no children to list.",
        "operationId": "getChildOrgs",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "page",
            "in": "query",
            "description": "Zero-based index of the result page to return.",
            "schema": {
              "type": "integer",
              "minimum": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Maximum number of items returned on each page.",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Direct child organizations of the parent organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Page of the direct child organizations of one parent. Carries only the organizations list and the total count; it is not the OrganizationsPage wrapper, whose AvailableOrganization rows expose owner and metadata.",
                  "additionalProperties": false,
                  "required": [
                    "organizations",
                    "totalCount"
                  ],
                  "properties": {
                    "organizations": {
                      "type": "array",
                      "description": "Direct child organizations in this page.",
                      "items": {
                        "type": "object",
                        "description": "Direct child organization as listed under its parent. A deliberately narrow projection of the organization record: it carries no owner, metadata, invite id, or members, because every holder of View Organizations in the parent can read this list and those fields are not part of what the parent is entitled to see. parentId, when present, is the id of the parent organization named in the request path.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "name",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Organization ID of the child.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the child organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the child organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the child organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the child organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the child organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "parentId": {
                            "description": "ID of the parent organization. Stamped at creation and never changed; absent only on a top-level organization, which this listing never returns.",
                            "x-go-name": "ParentID",
                            "x-oapi-codegen-extra-tags": {
                              "json": "parentId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the child organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the child organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of live direct children across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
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
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Create a child organization",
        "description": "Creates a new organization whose parent is the organization named by orgId. The path is the parent; the body is the same organization payload the flat create accepts (name, country, region, description) and carries no parentId - a parentId in the body is ignored. The parent is stamped at creation and cannot be changed afterwards. Authorization is the Create Organization permission key evaluated in the parent (orgId). The Provider Organization is never a valid parent: naming it, or the \"all\" scope, as orgId is refused with 403. A missing or soft-deleted parent is 404, and the body does not distinguish the two. An empty name is 400. On success the creator receives Organization Admin in the new child and the response is the same single-organization page wrapper the flat create returns; parentId is absent from it.",
        "operationId": "createChildOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "requestBody": {
          "description": "Body for creating or updating an organization",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating or updating an organization. Contains only client-settable fields.",
                "properties": {
                  "name": {
                    "description": "Name of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "country": {
                    "description": "Country of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "region": {
                    "description": "Region of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "description": {
                    "description": "Description of the organization.",
                    "type": "string",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "notifyOrgUpdate": {
                    "type": "boolean",
                    "description": "Indicates whether organization members should be notified of this update."
                  },
                  "preferences": {
                    "description": "Organization-level user experience preferences.",
                    "type": "object",
                    "required": [
                      "theme",
                      "dashboard"
                    ],
                    "properties": {
                      "theme": {
                        "x-go-type": "Theme",
                        "type": "object",
                        "description": "UI theme configured for an organization.",
                        "required": [
                          "id",
                          "logo"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Theme identifier.",
                            "format": "uuid",
                            "maxLength": 36
                          },
                          "logo": {
                            "x-go-type": "Logo",
                            "type": "object",
                            "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                            "required": [
                              "desktopView",
                              "mobileView",
                              "darkDesktopView",
                              "darkMobileView"
                            ],
                            "properties": {
                              "desktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "mobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkDesktopView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "darkMobileView": {
                                "x-go-type": "Location",
                                "type": "object",
                                "description": "Image asset anchored to a named location within an organization theme.",
                                "required": [
                                  "svg",
                                  "location"
                                ],
                                "properties": {
                                  "svg": {
                                    "type": "string",
                                    "description": "SVG markup for the asset.",
                                    "maxLength": 500
                                  },
                                  "location": {
                                    "type": "string",
                                    "description": "Named location of the asset (e.g. header, footer).",
                                    "maxLength": 500
                                  }
                                }
                              }
                            }
                          },
                          "vars": {
                            "type": "object",
                            "additionalProperties": true,
                            "description": "Arbitrary theme variables keyed by name."
                          }
                        }
                      },
                      "dashboard": {
                        "x-go-type": "DashboardPrefs",
                        "type": "object",
                        "description": "Preferences specific to dashboard behavior.",
                        "additionalProperties": true
                      },
                      "authBranding": {
                        "x-go-type": "AuthBranding",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "carousel": {
                            "type": "array",
                            "description": "Ordered slides rendered in the auth-page feature carousel.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single slide in the auth-page feature carousel.",
                              "required": [
                                "imageUrl",
                                "title",
                                "description"
                              ],
                              "properties": {
                                "imageUrl": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the slide image asset.",
                                  "x-go-name": "ImageURL"
                                },
                                "title": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "Slide title."
                                },
                                "description": {
                                  "type": "string",
                                  "maxLength": 2048,
                                  "description": "Slide description text."
                                }
                              }
                            }
                          },
                          "faqs": {
                            "type": "array",
                            "description": "FAQ entries rendered on the auth pages.",
                            "items": {
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "A single question/answer pair for the auth-page FAQ section.",
                              "required": [
                                "question",
                                "answer"
                              ],
                              "properties": {
                                "question": {
                                  "type": "string",
                                  "maxLength": 500,
                                  "description": "The question text."
                                },
                                "answer": {
                                  "type": "string",
                                  "maxLength": 5000,
                                  "description": "The answer text."
                                }
                              }
                            }
                          }
                        }
                      },
                      "links": {
                        "x-go-type": "Links",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "termsOfService": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Terms of Service page."
                          },
                          "privacy": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's Privacy Policy page."
                          },
                          "support": {
                            "type": "object",
                            "additionalProperties": {
                              "type": "string",
                              "maxLength": 2048
                            },
                            "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                          },
                          "social": {
                            "x-go-type": "Social",
                            "type": "object",
                            "x-internal": [
                              "cloud"
                            ],
                            "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                            "properties": {
                              "linkedin": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's LinkedIn profile.",
                                "x-go-name": "LinkedIn"
                              },
                              "x": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's X (formerly Twitter) profile.",
                                "x-go-name": "X"
                              },
                              "youtube": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the organization's YouTube channel.",
                                "x-go-name": "YouTube"
                              }
                            }
                          }
                        }
                      },
                      "showAuthCarousel": {
                        "type": "boolean",
                        "default": true,
                        "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                      },
                      "schedulePause": {
                        "x-go-type": "SchedulePausePayload",
                        "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "paused"
                        ],
                        "properties": {
                          "paused": {
                            "type": "boolean",
                            "description": "Whether every schedule in the organization is paused."
                          },
                          "reason": {
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Reason given for the pause. Cleared when the pause is lifted."
                          }
                        }
                      },
                      "riskDefaults": {
                        "x-go-type": "RiskDefaultsPayload",
                        "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "platforms"
                        ],
                        "properties": {
                          "platforms": {
                            "x-go-type": "RiskDefaultsPlatforms",
                            "type": "object",
                            "additionalProperties": false,
                            "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                            "properties": {
                              "linkedin": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "x": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "bluesky": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "reddit": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "hn": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "slack": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              },
                              "github": {
                                "x-go-type": "*posturev1beta3.Posture",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                  "name": "posturev1beta3"
                                },
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "title": "Posture Schema",
                                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                "type": "string",
                                "enum": [
                                  "cautious",
                                  "standard",
                                  "brisk"
                                ]
                              }
                            }
                          }
                        }
                      },
                      "hostedRuns": {
                        "x-go-type": "HostedRunsPreference",
                        "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "enabled"
                        ],
                        "properties": {
                          "enabled": {
                            "type": "boolean",
                            "default": true,
                            "description": "Whether hosted runners may run the organization's schedules."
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
        "responses": {
          "201": {
            "description": "Single-organization page response for the created child organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Single-organization wrapper used by current meshery-cloud organization handlers.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "organizations": {
                      "type": "array",
                      "description": "Organizations returned in this single-item page wrapper.",
                      "maxItems": 1,
                      "items": {
                        "type": "object",
                        "description": "Organization listing record used in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "description": "Organization ID.",
                            "x-go-name": "ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "name": {
                            "description": "Name of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "description": {
                            "description": "Description of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "country": {
                            "description": "Country of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "region": {
                            "description": "Region of the organization.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "domain": {
                            "description": "Custom domain assigned to the organization, when configured.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "owner": {
                            "description": "Display name of the organization owner.",
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "x-go-type": "OrgMetadata",
                            "type": "object",
                            "description": "Free-form metadata associated with an organization, including preferences.",
                            "required": [
                              "preferences"
                            ],
                            "properties": {
                              "preferences": {
                                "x-go-type": "Preferences",
                                "type": "object",
                                "description": "Organization-level user experience preferences.",
                                "required": [
                                  "theme",
                                  "dashboard"
                                ],
                                "properties": {
                                  "theme": {
                                    "x-go-type": "Theme",
                                    "type": "object",
                                    "description": "UI theme configured for an organization.",
                                    "required": [
                                      "id",
                                      "logo"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Theme identifier.",
                                        "format": "uuid",
                                        "maxLength": 36
                                      },
                                      "logo": {
                                        "x-go-type": "Logo",
                                        "type": "object",
                                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                                        "required": [
                                          "desktopView",
                                          "mobileView",
                                          "darkDesktopView",
                                          "darkMobileView"
                                        ],
                                        "properties": {
                                          "desktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "mobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkDesktopView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          },
                                          "darkMobileView": {
                                            "x-go-type": "Location",
                                            "type": "object",
                                            "description": "Image asset anchored to a named location within an organization theme.",
                                            "required": [
                                              "svg",
                                              "location"
                                            ],
                                            "properties": {
                                              "svg": {
                                                "type": "string",
                                                "description": "SVG markup for the asset.",
                                                "maxLength": 500
                                              },
                                              "location": {
                                                "type": "string",
                                                "description": "Named location of the asset (e.g. header, footer).",
                                                "maxLength": 500
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "vars": {
                                        "type": "object",
                                        "additionalProperties": true,
                                        "description": "Arbitrary theme variables keyed by name."
                                      }
                                    }
                                  },
                                  "dashboard": {
                                    "x-go-type": "DashboardPrefs",
                                    "type": "object",
                                    "description": "Preferences specific to dashboard behavior.",
                                    "additionalProperties": true
                                  },
                                  "authBranding": {
                                    "x-go-type": "AuthBranding",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "carousel": {
                                        "type": "array",
                                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single slide in the auth-page feature carousel.",
                                          "required": [
                                            "imageUrl",
                                            "title",
                                            "description"
                                          ],
                                          "properties": {
                                            "imageUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "maxLength": 2048,
                                              "description": "URL of the slide image asset.",
                                              "x-go-name": "ImageURL"
                                            },
                                            "title": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "Slide title."
                                            },
                                            "description": {
                                              "type": "string",
                                              "maxLength": 2048,
                                              "description": "Slide description text."
                                            }
                                          }
                                        }
                                      },
                                      "faqs": {
                                        "type": "array",
                                        "description": "FAQ entries rendered on the auth pages.",
                                        "items": {
                                          "type": "object",
                                          "x-internal": [
                                            "cloud"
                                          ],
                                          "description": "A single question/answer pair for the auth-page FAQ section.",
                                          "required": [
                                            "question",
                                            "answer"
                                          ],
                                          "properties": {
                                            "question": {
                                              "type": "string",
                                              "maxLength": 500,
                                              "description": "The question text."
                                            },
                                            "answer": {
                                              "type": "string",
                                              "maxLength": 5000,
                                              "description": "The answer text."
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "links": {
                                    "x-go-type": "Links",
                                    "type": "object",
                                    "x-internal": [
                                      "cloud"
                                    ],
                                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                                    "properties": {
                                      "termsOfService": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Terms of Service page."
                                      },
                                      "privacy": {
                                        "type": "string",
                                        "format": "uri",
                                        "maxLength": 2048,
                                        "description": "URL of the organization's Privacy Policy page."
                                      },
                                      "support": {
                                        "type": "object",
                                        "additionalProperties": {
                                          "type": "string",
                                          "maxLength": 2048
                                        },
                                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                                      },
                                      "social": {
                                        "x-go-type": "Social",
                                        "type": "object",
                                        "x-internal": [
                                          "cloud"
                                        ],
                                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                                        "properties": {
                                          "linkedin": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's LinkedIn profile.",
                                            "x-go-name": "LinkedIn"
                                          },
                                          "x": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's X (formerly Twitter) profile.",
                                            "x-go-name": "X"
                                          },
                                          "youtube": {
                                            "type": "string",
                                            "format": "uri",
                                            "maxLength": 2048,
                                            "description": "URL of the organization's YouTube channel.",
                                            "x-go-name": "YouTube"
                                          }
                                        }
                                      }
                                    }
                                  },
                                  "showAuthCarousel": {
                                    "type": "boolean",
                                    "default": true,
                                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                                  },
                                  "schedulePause": {
                                    "x-go-type": "SchedulePause",
                                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "properties": {
                                      "paused": {
                                        "type": "boolean",
                                        "description": "Whether every schedule in the organization is paused."
                                      },
                                      "reason": {
                                        "type": "string",
                                        "maxLength": 1000,
                                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                                      },
                                      "pausedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      },
                                      "pausedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                                      }
                                    }
                                  },
                                  "riskDefaults": {
                                    "x-go-type": "RiskDefaults",
                                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "platforms"
                                    ],
                                    "properties": {
                                      "platforms": {
                                        "x-go-type": "RiskDefaultsPlatforms",
                                        "type": "object",
                                        "additionalProperties": false,
                                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                                        "properties": {
                                          "linkedin": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "x": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "bluesky": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "reddit": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "hn": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "slack": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          },
                                          "github": {
                                            "x-go-type": "*posturev1beta3.Posture",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                              "name": "posturev1beta3"
                                            },
                                            "$schema": "http://json-schema.org/draft-07/schema#",
                                            "title": "Posture Schema",
                                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                            "type": "string",
                                            "enum": [
                                              "cautious",
                                              "standard",
                                              "brisk"
                                            ]
                                          }
                                        }
                                      },
                                      "updatedAt": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Time the map last changed. Server-managed."
                                      },
                                      "updatedBy": {
                                        "type": "string",
                                        "maxLength": 255,
                                        "description": "Identity that last changed the map. Server-managed."
                                      }
                                    }
                                  },
                                  "hostedRuns": {
                                    "x-go-type": "HostedRunsPreference",
                                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "enabled"
                                    ],
                                    "properties": {
                                      "enabled": {
                                        "type": "boolean",
                                        "default": true,
                                        "description": "Whether hosted runners may run the organization's schedules."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the organization was created.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the organization was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the organization was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "json": "deletedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type": "sql.NullTime",
                            "x-go-type-import": {
                              "path": "database/sql"
                            },
                            "x-go-type-skip-optional-pointer": true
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
      }
    },
    "/api/identity/orgs/{orgId}/preferences": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Get organization preferences",
        "description": "Returns preferences for the specified organization.",
        "operationId": "getOrgPreferences",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Organization metadata, including preferences",
            "headers": {
              "ETag": {
                "description": "Strong entity tag of the organization's stored preferences. It changes whenever the preferences change; send it back as `If-Match` to make a patchOrgPreferences write conditional.",
                "schema": {
                  "type": "string"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Free-form metadata associated with an organization, including preferences.",
                  "required": [
                    "preferences"
                  ],
                  "properties": {
                    "preferences": {
                      "x-go-type": "Preferences",
                      "type": "object",
                      "description": "Organization-level user experience preferences.",
                      "required": [
                        "theme",
                        "dashboard"
                      ],
                      "properties": {
                        "theme": {
                          "x-go-type": "Theme",
                          "type": "object",
                          "description": "UI theme configured for an organization.",
                          "required": [
                            "id",
                            "logo"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Theme identifier.",
                              "format": "uuid",
                              "maxLength": 36
                            },
                            "logo": {
                              "x-go-type": "Logo",
                              "type": "object",
                              "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                              "required": [
                                "desktopView",
                                "mobileView",
                                "darkDesktopView",
                                "darkMobileView"
                              ],
                              "properties": {
                                "desktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "mobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkDesktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkMobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                }
                              }
                            },
                            "vars": {
                              "type": "object",
                              "additionalProperties": true,
                              "description": "Arbitrary theme variables keyed by name."
                            }
                          }
                        },
                        "dashboard": {
                          "x-go-type": "DashboardPrefs",
                          "type": "object",
                          "description": "Preferences specific to dashboard behavior.",
                          "additionalProperties": true
                        },
                        "authBranding": {
                          "x-go-type": "AuthBranding",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "carousel": {
                              "type": "array",
                              "description": "Ordered slides rendered in the auth-page feature carousel.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single slide in the auth-page feature carousel.",
                                "required": [
                                  "imageUrl",
                                  "title",
                                  "description"
                                ],
                                "properties": {
                                  "imageUrl": {
                                    "type": "string",
                                    "format": "uri",
                                    "maxLength": 2048,
                                    "description": "URL of the slide image asset.",
                                    "x-go-name": "ImageURL"
                                  },
                                  "title": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "Slide title."
                                  },
                                  "description": {
                                    "type": "string",
                                    "maxLength": 2048,
                                    "description": "Slide description text."
                                  }
                                }
                              }
                            },
                            "faqs": {
                              "type": "array",
                              "description": "FAQ entries rendered on the auth pages.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single question/answer pair for the auth-page FAQ section.",
                                "required": [
                                  "question",
                                  "answer"
                                ],
                                "properties": {
                                  "question": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "The question text."
                                  },
                                  "answer": {
                                    "type": "string",
                                    "maxLength": 5000,
                                    "description": "The answer text."
                                  }
                                }
                              }
                            }
                          }
                        },
                        "links": {
                          "x-go-type": "Links",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "termsOfService": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Terms of Service page."
                            },
                            "privacy": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Privacy Policy page."
                            },
                            "support": {
                              "type": "object",
                              "additionalProperties": {
                                "type": "string",
                                "maxLength": 2048
                              },
                              "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                            },
                            "social": {
                              "x-go-type": "Social",
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                              "properties": {
                                "linkedin": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's LinkedIn profile.",
                                  "x-go-name": "LinkedIn"
                                },
                                "x": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's X (formerly Twitter) profile.",
                                  "x-go-name": "X"
                                },
                                "youtube": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's YouTube channel.",
                                  "x-go-name": "YouTube"
                                }
                              }
                            }
                          }
                        },
                        "showAuthCarousel": {
                          "type": "boolean",
                          "default": true,
                          "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                        },
                        "schedulePause": {
                          "x-go-type": "SchedulePause",
                          "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                          "type": "object",
                          "additionalProperties": false,
                          "properties": {
                            "paused": {
                              "type": "boolean",
                              "description": "Whether every schedule in the organization is paused."
                            },
                            "reason": {
                              "type": "string",
                              "maxLength": 1000,
                              "description": "Reason given for the pause. Cleared when the pause is lifted."
                            },
                            "pausedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            },
                            "pausedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            }
                          }
                        },
                        "riskDefaults": {
                          "x-go-type": "RiskDefaults",
                          "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "platforms"
                          ],
                          "properties": {
                            "platforms": {
                              "x-go-type": "RiskDefaultsPlatforms",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                              "properties": {
                                "linkedin": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "x": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "bluesky": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "reddit": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "hn": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "slack": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "github": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                }
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the map last changed. Server-managed."
                            },
                            "updatedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that last changed the map. Server-managed."
                            }
                          }
                        },
                        "hostedRuns": {
                          "x-go-type": "HostedRunsPreference",
                          "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "enabled"
                          ],
                          "properties": {
                            "enabled": {
                              "type": "boolean",
                              "default": true,
                              "description": "Whether hosted runners may run the organization's schedules."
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
          }
        }
      },
      "patch": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Partially update organization preferences",
        "description": "Merges the body into the organization's stored preferences. Every member of the body is optional: a member that is present replaces that member of the stored preferences as a whole, and a member that is omitted stays unchanged. An empty body changes nothing and returns the current preferences. Members may not be null. Authorization is the same as updating the organization (updateOrg) for every member, and changing `schedulePause`, `riskDefaults` or `hostedRuns` is additionally restricted to organization admins (otherwise 403, and nothing is written). Lifting the pause clears its reason and server-recorded fields exactly as updateOrg does. The optional `If-Match` header makes the write conditional on the entity tag the preferences carried when they were read (see the `ETag` header of getOrgPreferences and of this response): when it no longer matches, the request is refused with 412 and nothing is written. Without `If-Match` the write is unconditional.",
        "operationId": "patchOrgPreferences",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "If-Match",
            "in": "header",
            "required": false,
            "description": "Entity tag of the organization's preferences as last read, from the `ETag` header of getOrgPreferences or patchOrgPreferences. When present the write applies only if it still matches; otherwise 412.",
            "schema": {
              "type": "string",
              "maxLength": 255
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
                "description": "Partial update of organization preferences (patchOrgPreferences). Every member is optional: a present member replaces that member of the stored preferences as a whole, and an omitted member stays unchanged. Members are those of PreferencesPayload, with the same schemas, and may not be null.",
                "properties": {
                  "theme": {
                    "x-go-type": "Theme",
                    "type": "object",
                    "description": "UI theme configured for an organization.",
                    "required": [
                      "id",
                      "logo"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Theme identifier.",
                        "format": "uuid",
                        "maxLength": 36
                      },
                      "logo": {
                        "x-go-type": "Logo",
                        "type": "object",
                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                        "required": [
                          "desktopView",
                          "mobileView",
                          "darkDesktopView",
                          "darkMobileView"
                        ],
                        "properties": {
                          "desktopView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "mobileView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "darkDesktopView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "darkMobileView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          }
                        }
                      },
                      "vars": {
                        "type": "object",
                        "additionalProperties": true,
                        "description": "Arbitrary theme variables keyed by name."
                      }
                    }
                  },
                  "dashboard": {
                    "x-go-type": "DashboardPrefs",
                    "type": "object",
                    "description": "Preferences specific to dashboard behavior.",
                    "additionalProperties": true
                  },
                  "authBranding": {
                    "x-go-type": "AuthBranding",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "carousel": {
                        "type": "array",
                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                        "items": {
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "A single slide in the auth-page feature carousel.",
                          "required": [
                            "imageUrl",
                            "title",
                            "description"
                          ],
                          "properties": {
                            "imageUrl": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the slide image asset.",
                              "x-go-name": "ImageURL"
                            },
                            "title": {
                              "type": "string",
                              "maxLength": 500,
                              "description": "Slide title."
                            },
                            "description": {
                              "type": "string",
                              "maxLength": 2048,
                              "description": "Slide description text."
                            }
                          }
                        }
                      },
                      "faqs": {
                        "type": "array",
                        "description": "FAQ entries rendered on the auth pages.",
                        "items": {
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "A single question/answer pair for the auth-page FAQ section.",
                          "required": [
                            "question",
                            "answer"
                          ],
                          "properties": {
                            "question": {
                              "type": "string",
                              "maxLength": 500,
                              "description": "The question text."
                            },
                            "answer": {
                              "type": "string",
                              "maxLength": 5000,
                              "description": "The answer text."
                            }
                          }
                        }
                      }
                    }
                  },
                  "links": {
                    "x-go-type": "Links",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "termsOfService": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's Terms of Service page."
                      },
                      "privacy": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's Privacy Policy page."
                      },
                      "support": {
                        "type": "object",
                        "additionalProperties": {
                          "type": "string",
                          "maxLength": 2048
                        },
                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                      },
                      "social": {
                        "x-go-type": "Social",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "linkedin": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's LinkedIn profile.",
                            "x-go-name": "LinkedIn"
                          },
                          "x": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's X (formerly Twitter) profile.",
                            "x-go-name": "X"
                          },
                          "youtube": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's YouTube channel.",
                            "x-go-name": "YouTube"
                          }
                        }
                      }
                    }
                  },
                  "showAuthCarousel": {
                    "type": "boolean",
                    "description": "Whether the feature carousel renders on the organization's auth pages. Omitted keeps the stored value."
                  },
                  "schedulePause": {
                    "x-go-type": "SchedulePausePayload",
                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitted keeps the current pause unchanged; it does not lift the pause.",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "paused"
                    ],
                    "properties": {
                      "paused": {
                        "type": "boolean",
                        "description": "Whether every schedule in the organization is paused."
                      },
                      "reason": {
                        "type": "string",
                        "maxLength": 1000,
                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                      }
                    }
                  },
                  "riskDefaults": {
                    "x-go-type": "RiskDefaultsPayload",
                    "description": "The organization's Risk Profile preset per platform, replaced as a whole when present. Changing it requires organization admin; a write from anyone else that changes it is refused with 403. Omitted keeps the current value unchanged.",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "platforms"
                    ],
                    "properties": {
                      "platforms": {
                        "x-go-type": "RiskDefaultsPlatforms",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                        "properties": {
                          "linkedin": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "x": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "bluesky": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "reddit": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "hn": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "slack": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "github": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          }
                        }
                      }
                    }
                  },
                  "hostedRuns": {
                    "x-go-type": "HostedRunsPreference",
                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitted keeps the current value unchanged.",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "enabled"
                    ],
                    "properties": {
                      "enabled": {
                        "type": "boolean",
                        "default": true,
                        "description": "Whether hosted runners may run the organization's schedules."
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Organization metadata with the merged preferences",
            "headers": {
              "ETag": {
                "description": "Strong entity tag of the organization's stored preferences. It changes whenever the preferences change; send it back as `If-Match` to make a patchOrgPreferences write conditional.",
                "schema": {
                  "type": "string"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Free-form metadata associated with an organization, including preferences.",
                  "required": [
                    "preferences"
                  ],
                  "properties": {
                    "preferences": {
                      "x-go-type": "Preferences",
                      "type": "object",
                      "description": "Organization-level user experience preferences.",
                      "required": [
                        "theme",
                        "dashboard"
                      ],
                      "properties": {
                        "theme": {
                          "x-go-type": "Theme",
                          "type": "object",
                          "description": "UI theme configured for an organization.",
                          "required": [
                            "id",
                            "logo"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Theme identifier.",
                              "format": "uuid",
                              "maxLength": 36
                            },
                            "logo": {
                              "x-go-type": "Logo",
                              "type": "object",
                              "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                              "required": [
                                "desktopView",
                                "mobileView",
                                "darkDesktopView",
                                "darkMobileView"
                              ],
                              "properties": {
                                "desktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "mobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkDesktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkMobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                }
                              }
                            },
                            "vars": {
                              "type": "object",
                              "additionalProperties": true,
                              "description": "Arbitrary theme variables keyed by name."
                            }
                          }
                        },
                        "dashboard": {
                          "x-go-type": "DashboardPrefs",
                          "type": "object",
                          "description": "Preferences specific to dashboard behavior.",
                          "additionalProperties": true
                        },
                        "authBranding": {
                          "x-go-type": "AuthBranding",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "carousel": {
                              "type": "array",
                              "description": "Ordered slides rendered in the auth-page feature carousel.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single slide in the auth-page feature carousel.",
                                "required": [
                                  "imageUrl",
                                  "title",
                                  "description"
                                ],
                                "properties": {
                                  "imageUrl": {
                                    "type": "string",
                                    "format": "uri",
                                    "maxLength": 2048,
                                    "description": "URL of the slide image asset.",
                                    "x-go-name": "ImageURL"
                                  },
                                  "title": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "Slide title."
                                  },
                                  "description": {
                                    "type": "string",
                                    "maxLength": 2048,
                                    "description": "Slide description text."
                                  }
                                }
                              }
                            },
                            "faqs": {
                              "type": "array",
                              "description": "FAQ entries rendered on the auth pages.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single question/answer pair for the auth-page FAQ section.",
                                "required": [
                                  "question",
                                  "answer"
                                ],
                                "properties": {
                                  "question": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "The question text."
                                  },
                                  "answer": {
                                    "type": "string",
                                    "maxLength": 5000,
                                    "description": "The answer text."
                                  }
                                }
                              }
                            }
                          }
                        },
                        "links": {
                          "x-go-type": "Links",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "termsOfService": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Terms of Service page."
                            },
                            "privacy": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Privacy Policy page."
                            },
                            "support": {
                              "type": "object",
                              "additionalProperties": {
                                "type": "string",
                                "maxLength": 2048
                              },
                              "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                            },
                            "social": {
                              "x-go-type": "Social",
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                              "properties": {
                                "linkedin": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's LinkedIn profile.",
                                  "x-go-name": "LinkedIn"
                                },
                                "x": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's X (formerly Twitter) profile.",
                                  "x-go-name": "X"
                                },
                                "youtube": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's YouTube channel.",
                                  "x-go-name": "YouTube"
                                }
                              }
                            }
                          }
                        },
                        "showAuthCarousel": {
                          "type": "boolean",
                          "default": true,
                          "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                        },
                        "schedulePause": {
                          "x-go-type": "SchedulePause",
                          "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                          "type": "object",
                          "additionalProperties": false,
                          "properties": {
                            "paused": {
                              "type": "boolean",
                              "description": "Whether every schedule in the organization is paused."
                            },
                            "reason": {
                              "type": "string",
                              "maxLength": 1000,
                              "description": "Reason given for the pause. Cleared when the pause is lifted."
                            },
                            "pausedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            },
                            "pausedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            }
                          }
                        },
                        "riskDefaults": {
                          "x-go-type": "RiskDefaults",
                          "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "platforms"
                          ],
                          "properties": {
                            "platforms": {
                              "x-go-type": "RiskDefaultsPlatforms",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                              "properties": {
                                "linkedin": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "x": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "bluesky": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "reddit": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "hn": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "slack": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "github": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                }
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the map last changed. Server-managed."
                            },
                            "updatedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that last changed the map. Server-managed."
                            }
                          }
                        },
                        "hostedRuns": {
                          "x-go-type": "HostedRunsPreference",
                          "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "enabled"
                          ],
                          "properties": {
                            "enabled": {
                              "type": "boolean",
                              "default": true,
                              "description": "Whether hosted runners may run the organization's schedules."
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
          "412": {
            "description": "Precondition failed - `If-Match` does not match the current entity tag of the organization's preferences, so nothing was written. Read the preferences again and reapply the change."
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
    "/api/identity/orgs/{orgId}/schedule-pause": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Get the organization schedule pause",
        "operationId": "getOrgSchedulePause",
        "x-mcp": {
          "expose": true,
          "title": "Get the organization schedule pause",
          "scope": "schedule:read",
          "description": "Read-only. Returns whether all scheduled work of the organization named by `orgId` is paused: `paused`, and while it holds the `reason`, `pausedAt` and `pausedBy`. While it holds, no desktop app of the organization starts a scheduled run; a run already in progress finishes. When `X-Current-Orgid` is also sent it must name the same organization as `orgId`, else 400."
        },
        "description": "Returns the organization-wide schedule pause and nothing else about the organization. Unset reads as `paused` false. Authorization is one permission key in the organization named by `orgId` (\"Workflow Management / Schedules: View Schedules\", in the Schedule View keychain, whose OAuth scope is `schedule:read`); a caller without it receives 403. The caller must be a live member of that organization; a caller who is not receives 404. When `X-Current-Orgid` is also sent it must name the same organization as `orgId` (the organization selector in docs/mcp-operation-contract.md); a mismatch answers 400. See docs/schedule-pause-contract.md.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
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
            "description": "The organization schedule pause",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Organization-wide pause of scheduled work, stored in organization.metadata.preferences. While `paused` is true no schedule in the organization is claimed. Set or lift it by updating the organization's preferences, or alone through updateOrgSchedulePause. Unset is treated as not paused. Lifting the pause (`paused` false) clears `reason`, `pausedAt` and `pausedBy` on the server, so a stored `paused` false never carries a stale pause time or identity.",
                  "properties": {
                    "paused": {
                      "type": "boolean",
                      "description": "Whether every schedule in the organization is paused."
                    },
                    "reason": {
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Reason given for the pause. Cleared when the pause is lifted."
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                    },
                    "pausedBy": {
                      "type": "string",
                      "maxLength": 255,
                      "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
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
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Set or lift the organization schedule pause",
        "x-mcp": {
          "expose": true,
          "title": "Pause or resume all scheduled work",
          "scope": "controls:write",
          "description": "Pauses or resumes all scheduled work of the organization named by `orgId`, and changes nothing else about it. Send `paused` true, with an optional `reason`, to pause: no desktop app of the organization starts a scheduled run while it holds, and a run already in progress finishes (stop all scheduled work with `updateOrgScheduleStop` instead). Send `paused` false to resume. Sending the state the organization is already in succeeds and returns it. Needs the Pause schedules permission, which organization admins hold; otherwise 403. When `X-Current-Orgid` is also sent it must name the same organization as `orgId`, else 400."
        },
        "description": "Sets or lifts the organization-wide schedule pause and changes nothing else about the organization: no other preference, no branding, no links. The body is the closed SchedulePausePayload (`paused` required, `reason` optional); an echoed `pausedAt` or `pausedBy` is refused with 400. `paused` true pauses every schedule in the organization, and the server records `pausedAt` and `pausedBy`. `paused` false lifts the pause and clears `reason`, `pausedAt` and `pausedBy`. The call is idempotent: sending the state the organization is already in succeeds and returns it. It answers the resulting SchedulePause. Authorization is one permission key in the organization named by `orgId` (\"Workflow Management / Schedules: Pause schedules\", in the Control Edit keychain, whose OAuth scope is `controls:write`), seeded to the organization admin role; a caller without it receives 403 and nothing is written. The broad updateOrg and patchOrgPreferences operations can still change `schedulePause`; there the change requires organization admin, as before. The caller must be a live member of the organization named by `orgId`; a caller who is not receives 404. When `X-Current-Orgid` is also sent it must name the same organization as `orgId` (the organization selector in docs/mcp-operation-contract.md); a mismatch answers 400 and nothing is written. See docs/schedule-pause-contract.md.",
        "operationId": "updateOrgSchedulePause",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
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
                "additionalProperties": false,
                "description": "Client-settable organization pause. Carries only `paused` and `reason`; `pausedAt` and `pausedBy` are recorded by the server and refused here. `paused` is required whenever `schedulePause` is sent, so a write can never lift the pause by omission.",
                "required": [
                  "paused"
                ],
                "properties": {
                  "paused": {
                    "type": "boolean",
                    "description": "Whether every schedule in the organization is paused."
                  },
                  "reason": {
                    "type": "string",
                    "maxLength": 1000,
                    "description": "Reason given for the pause. Cleared when the pause is lifted."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The organization schedule pause after the change",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Organization-wide pause of scheduled work, stored in organization.metadata.preferences. While `paused` is true no schedule in the organization is claimed. Set or lift it by updating the organization's preferences, or alone through updateOrgSchedulePause. Unset is treated as not paused. Lifting the pause (`paused` false) clears `reason`, `pausedAt` and `pausedBy` on the server, so a stored `paused` false never carries a stale pause time or identity.",
                  "properties": {
                    "paused": {
                      "type": "boolean",
                      "description": "Whether every schedule in the organization is paused."
                    },
                    "reason": {
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Reason given for the pause. Cleared when the pause is lifted."
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                    },
                    "pausedBy": {
                      "type": "string",
                      "maxLength": 255,
                      "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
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
    "/api/identity/orgs/{orgId}/teams/{teamId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Add team to organization or soft delete team",
        "description": "Adds a team to an organization. If request body contains action=delete, tombstones a team by setting its deletedAt timestamp. The team's organization mapping remains intact.",
        "operationId": "addTeamToOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "teamId",
            "in": "path",
            "required": true,
            "description": "Team ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "team_id",
                "json": "team_id"
              },
              "x-go-type-name": "TeamId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Optional action payload for POST on /api/identity/orgs/{orgId}/teams/{teamId}.",
                "properties": {
                  "action": {
                    "type": "string",
                    "description": "Internal action to perform on the team resource.",
                    "enum": [
                      "delete"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Team added to organization or team tombstoned",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "description": "Paginated list of team-organization mappings.",
                      "properties": {
                        "page": {
                          "type": "integer",
                          "description": "Zero-based page index returned in this response.",
                          "minimum": 0
                        },
                        "pageSize": {
                          "type": "integer",
                          "description": "Maximum number of items returned on each page.",
                          "minimum": 1,
                          "x-oapi-codegen-extra-tags": {
                            "json": "pageSize,omitempty"
                          }
                        },
                        "totalCount": {
                          "type": "integer",
                          "description": "Total number of items across all pages.",
                          "minimum": 0,
                          "x-oapi-codegen-extra-tags": {
                            "json": "totalCount,omitempty"
                          }
                        },
                        "teamsOrganizationsMapping": {
                          "type": "array",
                          "description": "Team-organization mapping entries.",
                          "items": {
                            "type": "object",
                            "description": "Junction record linking a team to an organization.",
                            "properties": {
                              "id": {
                                "description": "Mapping record ID.",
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
                              "orgId": {
                                "description": "Organization ID for this mapping.",
                                "x-go-name": "OrgID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "org_id",
                                  "json": "orgId"
                                },
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "teamId": {
                                "description": "Team ID for this mapping.",
                                "x-go-name": "TeamID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "team_id",
                                  "json": "teamId"
                                },
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "createdAt": {
                                "description": "Timestamp when the mapping was created.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at",
                                  "json": "createdAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp when the mapping was last updated.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at",
                                  "json": "updatedAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deletedAt": {
                                "description": "Timestamp when the mapping was soft-deleted.",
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
                              }
                            }
                          }
                        }
                      }
                    },
                    {
                      "type": "object",
                      "description": "Paginated list of teams.",
                      "properties": {
                        "page": {
                          "type": "integer",
                          "description": "Zero-based page index returned in this response.",
                          "minimum": 0
                        },
                        "pageSize": {
                          "type": "integer",
                          "description": "Maximum number of items returned on each page.",
                          "minimum": 1,
                          "x-oapi-codegen-extra-tags": {
                            "json": "pageSize,omitempty"
                          }
                        },
                        "totalCount": {
                          "type": "integer",
                          "description": "Total number of items across all pages.",
                          "minimum": 0,
                          "x-oapi-codegen-extra-tags": {
                            "json": "totalCount,omitempty"
                          }
                        },
                        "teams": {
                          "type": "array",
                          "description": "Teams in this page.",
                          "items": {
                            "type": "object",
                            "description": "Team listing record used in team listings associated with an organization.",
                            "properties": {
                              "id": {
                                "description": "Team ID.",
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
                                "description": "Name of the team.",
                                "type": "string",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "description": {
                                "description": "Description of the team.",
                                "type": "string",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "owner": {
                                "description": "Display name of the team owner.",
                                "type": "string",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "metadata": {
                                "description": "Free-form team metadata.",
                                "type": "object",
                                "additionalProperties": {
                                  "type": "string"
                                },
                                "x-go-type-skip-optional-pointer": true
                              },
                              "createdAt": {
                                "description": "Timestamp when the team was created.",
                                "x-oapi-codegen-extra-tags": {
                                  "json": "createdAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp when the team was last updated.",
                                "x-oapi-codegen-extra-tags": {
                                  "json": "updatedAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deletedAt": {
                                "description": "Timestamp when the team was soft-deleted.",
                                "x-oapi-codegen-extra-tags": {
                                  "json": "deletedAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type": "sql.NullTime",
                                "x-go-type-import": {
                                  "path": "database/sql"
                                },
                                "x-go-type-skip-optional-pointer": true
                              }
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Bad request"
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
            "description": "Not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/identity/orgs/{orgId}/teams/{teamId}/remove": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Remove team from organization",
        "description": "Removes (unassigns) a team from an organization.",
        "operationId": "removeTeamFromOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "teamId",
            "in": "path",
            "required": true,
            "description": "Team ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "team_id",
                "json": "team_id"
              },
              "x-go-type-name": "TeamId",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Team removed from organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of team-organization mappings.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "teamsOrganizationsMapping": {
                      "type": "array",
                      "description": "Team-organization mapping entries.",
                      "items": {
                        "type": "object",
                        "description": "Junction record linking a team to an organization.",
                        "properties": {
                          "id": {
                            "description": "Mapping record ID.",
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
                          "orgId": {
                            "description": "Organization ID for this mapping.",
                            "x-go-name": "OrgID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "teamId": {
                            "description": "Team ID for this mapping.",
                            "x-go-name": "TeamID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "team_id",
                              "json": "teamId"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the mapping was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "json": "createdAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the mapping was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt,omitempty"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the mapping was soft-deleted.",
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
            "description": "Bad request"
          },
          "401": {
            "description": "Unauthorized"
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
            "description": "Not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/identity/orgs/{orgId}/users/{userId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Add user to organization",
        "description": "Adds the specified user to the organization identified by orgId.",
        "operationId": "addUserToOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "userId",
            "in": "path",
            "required": true,
            "description": "User ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "user_id",
                "json": "user_id"
              },
              "x-go-name": "UserID",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "201": {
            "description": "User added to organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": true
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
            "description": "Internal server error"
          }
        }
      },
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Organizations"
        ],
        "security": [
          {
            "jwt": []
          }
        ],
        "summary": "Remove user from organization",
        "description": "Removes the specified user from the organization identified by orgId.",
        "operationId": "deleteUserFromOrg",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "org_id",
                "json": "org_id"
              },
              "x-go-type-name": "OrganizationId",
              "x-go-type-skip-optional-pointer": true
            }
          },
          {
            "name": "userId",
            "in": "path",
            "required": true,
            "description": "User ID.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "user_id",
                "json": "user_id"
              },
              "x-go-name": "UserID",
              "x-go-type-skip-optional-pointer": true
            }
          }
        ],
        "responses": {
          "204": {
            "description": "User removed from organization"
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
            "description": "Internal server error"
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
      }
    },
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
      },
      "orgId": {
        "name": "orgId",
        "in": "path",
        "required": true,
        "description": "Organization ID.",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "org_id",
            "json": "org_id"
          },
          "x-go-type-name": "OrganizationId",
          "x-go-type-skip-optional-pointer": true
        }
      },
      "userId": {
        "name": "userId",
        "in": "path",
        "required": true,
        "description": "User ID.",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "user_id",
            "json": "user_id"
          },
          "x-go-name": "UserID",
          "x-go-type-skip-optional-pointer": true
        }
      },
      "teamId": {
        "name": "teamId",
        "in": "path",
        "required": true,
        "description": "Team ID.",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "team_id",
            "json": "team_id"
          },
          "x-go-type-name": "TeamId",
          "x-go-type-skip-optional-pointer": true
        }
      },
      "page": {
        "name": "page",
        "in": "query",
        "description": "Zero-based index of the result page to return.",
        "schema": {
          "type": "integer",
          "minimum": 0
        }
      },
      "pageSize": {
        "name": "pageSize",
        "in": "query",
        "description": "Maximum number of items returned on each page.",
        "schema": {
          "type": "integer",
          "minimum": 1
        }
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
      "all": {
        "name": "all",
        "in": "query",
        "description": "Get all possible entries",
        "schema": {
          "type": "boolean"
        }
      },
      "ifMatch": {
        "name": "If-Match",
        "in": "header",
        "required": false,
        "description": "Entity tag of the organization's preferences as last read, from the `ETag` header of getOrgPreferences or patchOrgPreferences. When present the write applies only if it still matches; otherwise 412.",
        "schema": {
          "type": "string",
          "maxLength": 255
        }
      }
    },
    "headers": {
      "PreferencesETag": {
        "description": "Strong entity tag of the organization's stored preferences. It changes whenever the preferences change; send it back as `If-Match` to make a patchOrgPreferences write conditional.",
        "schema": {
          "type": "string"
        }
      }
    },
    "requestBodies": {
      "organizationPayload": {
        "description": "Body for creating or updating an organization",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Payload for creating or updating an organization. Contains only client-settable fields.",
              "properties": {
                "name": {
                  "description": "Name of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "country": {
                  "description": "Country of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "region": {
                  "description": "Region of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "notifyOrgUpdate": {
                  "type": "boolean",
                  "description": "Indicates whether organization members should be notified of this update."
                },
                "preferences": {
                  "description": "Organization-level user experience preferences.",
                  "type": "object",
                  "required": [
                    "theme",
                    "dashboard"
                  ],
                  "properties": {
                    "theme": {
                      "x-go-type": "Theme",
                      "type": "object",
                      "description": "UI theme configured for an organization.",
                      "required": [
                        "id",
                        "logo"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Theme identifier.",
                          "format": "uuid",
                          "maxLength": 36
                        },
                        "logo": {
                          "x-go-type": "Logo",
                          "type": "object",
                          "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                          "required": [
                            "desktopView",
                            "mobileView",
                            "darkDesktopView",
                            "darkMobileView"
                          ],
                          "properties": {
                            "desktopView": {
                              "x-go-type": "Location",
                              "type": "object",
                              "description": "Image asset anchored to a named location within an organization theme.",
                              "required": [
                                "svg",
                                "location"
                              ],
                              "properties": {
                                "svg": {
                                  "type": "string",
                                  "description": "SVG markup for the asset.",
                                  "maxLength": 500
                                },
                                "location": {
                                  "type": "string",
                                  "description": "Named location of the asset (e.g. header, footer).",
                                  "maxLength": 500
                                }
                              }
                            },
                            "mobileView": {
                              "x-go-type": "Location",
                              "type": "object",
                              "description": "Image asset anchored to a named location within an organization theme.",
                              "required": [
                                "svg",
                                "location"
                              ],
                              "properties": {
                                "svg": {
                                  "type": "string",
                                  "description": "SVG markup for the asset.",
                                  "maxLength": 500
                                },
                                "location": {
                                  "type": "string",
                                  "description": "Named location of the asset (e.g. header, footer).",
                                  "maxLength": 500
                                }
                              }
                            },
                            "darkDesktopView": {
                              "x-go-type": "Location",
                              "type": "object",
                              "description": "Image asset anchored to a named location within an organization theme.",
                              "required": [
                                "svg",
                                "location"
                              ],
                              "properties": {
                                "svg": {
                                  "type": "string",
                                  "description": "SVG markup for the asset.",
                                  "maxLength": 500
                                },
                                "location": {
                                  "type": "string",
                                  "description": "Named location of the asset (e.g. header, footer).",
                                  "maxLength": 500
                                }
                              }
                            },
                            "darkMobileView": {
                              "x-go-type": "Location",
                              "type": "object",
                              "description": "Image asset anchored to a named location within an organization theme.",
                              "required": [
                                "svg",
                                "location"
                              ],
                              "properties": {
                                "svg": {
                                  "type": "string",
                                  "description": "SVG markup for the asset.",
                                  "maxLength": 500
                                },
                                "location": {
                                  "type": "string",
                                  "description": "Named location of the asset (e.g. header, footer).",
                                  "maxLength": 500
                                }
                              }
                            }
                          }
                        },
                        "vars": {
                          "type": "object",
                          "additionalProperties": true,
                          "description": "Arbitrary theme variables keyed by name."
                        }
                      }
                    },
                    "dashboard": {
                      "x-go-type": "DashboardPrefs",
                      "type": "object",
                      "description": "Preferences specific to dashboard behavior.",
                      "additionalProperties": true
                    },
                    "authBranding": {
                      "x-go-type": "AuthBranding",
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                      "properties": {
                        "carousel": {
                          "type": "array",
                          "description": "Ordered slides rendered in the auth-page feature carousel.",
                          "items": {
                            "type": "object",
                            "x-internal": [
                              "cloud"
                            ],
                            "description": "A single slide in the auth-page feature carousel.",
                            "required": [
                              "imageUrl",
                              "title",
                              "description"
                            ],
                            "properties": {
                              "imageUrl": {
                                "type": "string",
                                "format": "uri",
                                "maxLength": 2048,
                                "description": "URL of the slide image asset.",
                                "x-go-name": "ImageURL"
                              },
                              "title": {
                                "type": "string",
                                "maxLength": 500,
                                "description": "Slide title."
                              },
                              "description": {
                                "type": "string",
                                "maxLength": 2048,
                                "description": "Slide description text."
                              }
                            }
                          }
                        },
                        "faqs": {
                          "type": "array",
                          "description": "FAQ entries rendered on the auth pages.",
                          "items": {
                            "type": "object",
                            "x-internal": [
                              "cloud"
                            ],
                            "description": "A single question/answer pair for the auth-page FAQ section.",
                            "required": [
                              "question",
                              "answer"
                            ],
                            "properties": {
                              "question": {
                                "type": "string",
                                "maxLength": 500,
                                "description": "The question text."
                              },
                              "answer": {
                                "type": "string",
                                "maxLength": 5000,
                                "description": "The answer text."
                              }
                            }
                          }
                        }
                      }
                    },
                    "links": {
                      "x-go-type": "Links",
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                      "properties": {
                        "termsOfService": {
                          "type": "string",
                          "format": "uri",
                          "maxLength": 2048,
                          "description": "URL of the organization's Terms of Service page."
                        },
                        "privacy": {
                          "type": "string",
                          "format": "uri",
                          "maxLength": 2048,
                          "description": "URL of the organization's Privacy Policy page."
                        },
                        "support": {
                          "type": "object",
                          "additionalProperties": {
                            "type": "string",
                            "maxLength": 2048
                          },
                          "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                        },
                        "social": {
                          "x-go-type": "Social",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "linkedin": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's LinkedIn profile.",
                              "x-go-name": "LinkedIn"
                            },
                            "x": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's X (formerly Twitter) profile.",
                              "x-go-name": "X"
                            },
                            "youtube": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's YouTube channel.",
                              "x-go-name": "YouTube"
                            }
                          }
                        }
                      }
                    },
                    "showAuthCarousel": {
                      "type": "boolean",
                      "default": true,
                      "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                    },
                    "schedulePause": {
                      "x-go-type": "SchedulePausePayload",
                      "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "paused"
                      ],
                      "properties": {
                        "paused": {
                          "type": "boolean",
                          "description": "Whether every schedule in the organization is paused."
                        },
                        "reason": {
                          "type": "string",
                          "maxLength": 1000,
                          "description": "Reason given for the pause. Cleared when the pause is lifted."
                        }
                      }
                    },
                    "riskDefaults": {
                      "x-go-type": "RiskDefaultsPayload",
                      "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "platforms"
                      ],
                      "properties": {
                        "platforms": {
                          "x-go-type": "RiskDefaultsPlatforms",
                          "type": "object",
                          "additionalProperties": false,
                          "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                          "properties": {
                            "linkedin": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "x": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "bluesky": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "reddit": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "hn": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "slack": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            },
                            "github": {
                              "x-go-type": "*posturev1beta3.Posture",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                "name": "posturev1beta3"
                              },
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Posture Schema",
                              "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                              "type": "string",
                              "enum": [
                                "cautious",
                                "standard",
                                "brisk"
                              ]
                            }
                          }
                        }
                      }
                    },
                    "hostedRuns": {
                      "x-go-type": "HostedRunsPreference",
                      "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "enabled"
                      ],
                      "properties": {
                        "enabled": {
                          "type": "boolean",
                          "default": true,
                          "description": "Whether hosted runners may run the organization's schedules."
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
    "schemas": {
      "UUID": {
        "type": "string",
        "format": "uuid",
        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
        "x-go-type": "uuid.UUID",
        "x-go-type-import": {
          "path": "github.com/gofrs/uuid"
        }
      },
      "NullableTime": {
        "type": "string",
        "format": "date-time",
        "x-go-type": "sql.NullTime",
        "x-go-type-import": {
          "path": "database/sql"
        },
        "x-go-type-skip-optional-pointer": true
      },
      "Time": {
        "type": "string",
        "format": "date-time",
        "x-go-type-skip-optional-pointer": true
      },
      "Text": {
        "type": "string",
        "x-go-type-skip-optional-pointer": true
      },
      "MapObject": {
        "type": "object",
        "additionalProperties": {
          "type": "string"
        },
        "x-go-type-skip-optional-pointer": true
      },
      "OrgTeamActionPayload": {
        "type": "object",
        "description": "Optional action payload for POST on /api/identity/orgs/{orgId}/teams/{teamId}.",
        "properties": {
          "action": {
            "type": "string",
            "description": "Internal action to perform on the team resource.",
            "enum": [
              "delete"
            ]
          }
        }
      },
      "Location": {
        "type": "object",
        "description": "Image asset anchored to a named location within an organization theme.",
        "required": [
          "svg",
          "location"
        ],
        "properties": {
          "svg": {
            "type": "string",
            "description": "SVG markup for the asset.",
            "maxLength": 500
          },
          "location": {
            "type": "string",
            "description": "Named location of the asset (e.g. header, footer).",
            "maxLength": 500
          }
        }
      },
      "Logo": {
        "type": "object",
        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
        "required": [
          "desktopView",
          "mobileView",
          "darkDesktopView",
          "darkMobileView"
        ],
        "properties": {
          "desktopView": {
            "x-go-type": "Location",
            "type": "object",
            "description": "Image asset anchored to a named location within an organization theme.",
            "required": [
              "svg",
              "location"
            ],
            "properties": {
              "svg": {
                "type": "string",
                "description": "SVG markup for the asset.",
                "maxLength": 500
              },
              "location": {
                "type": "string",
                "description": "Named location of the asset (e.g. header, footer).",
                "maxLength": 500
              }
            }
          },
          "mobileView": {
            "x-go-type": "Location",
            "type": "object",
            "description": "Image asset anchored to a named location within an organization theme.",
            "required": [
              "svg",
              "location"
            ],
            "properties": {
              "svg": {
                "type": "string",
                "description": "SVG markup for the asset.",
                "maxLength": 500
              },
              "location": {
                "type": "string",
                "description": "Named location of the asset (e.g. header, footer).",
                "maxLength": 500
              }
            }
          },
          "darkDesktopView": {
            "x-go-type": "Location",
            "type": "object",
            "description": "Image asset anchored to a named location within an organization theme.",
            "required": [
              "svg",
              "location"
            ],
            "properties": {
              "svg": {
                "type": "string",
                "description": "SVG markup for the asset.",
                "maxLength": 500
              },
              "location": {
                "type": "string",
                "description": "Named location of the asset (e.g. header, footer).",
                "maxLength": 500
              }
            }
          },
          "darkMobileView": {
            "x-go-type": "Location",
            "type": "object",
            "description": "Image asset anchored to a named location within an organization theme.",
            "required": [
              "svg",
              "location"
            ],
            "properties": {
              "svg": {
                "type": "string",
                "description": "SVG markup for the asset.",
                "maxLength": 500
              },
              "location": {
                "type": "string",
                "description": "Named location of the asset (e.g. header, footer).",
                "maxLength": 500
              }
            }
          }
        }
      },
      "Theme": {
        "type": "object",
        "description": "UI theme configured for an organization.",
        "required": [
          "id",
          "logo"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Theme identifier.",
            "format": "uuid",
            "maxLength": 36
          },
          "logo": {
            "x-go-type": "Logo",
            "type": "object",
            "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
            "required": [
              "desktopView",
              "mobileView",
              "darkDesktopView",
              "darkMobileView"
            ],
            "properties": {
              "desktopView": {
                "x-go-type": "Location",
                "type": "object",
                "description": "Image asset anchored to a named location within an organization theme.",
                "required": [
                  "svg",
                  "location"
                ],
                "properties": {
                  "svg": {
                    "type": "string",
                    "description": "SVG markup for the asset.",
                    "maxLength": 500
                  },
                  "location": {
                    "type": "string",
                    "description": "Named location of the asset (e.g. header, footer).",
                    "maxLength": 500
                  }
                }
              },
              "mobileView": {
                "x-go-type": "Location",
                "type": "object",
                "description": "Image asset anchored to a named location within an organization theme.",
                "required": [
                  "svg",
                  "location"
                ],
                "properties": {
                  "svg": {
                    "type": "string",
                    "description": "SVG markup for the asset.",
                    "maxLength": 500
                  },
                  "location": {
                    "type": "string",
                    "description": "Named location of the asset (e.g. header, footer).",
                    "maxLength": 500
                  }
                }
              },
              "darkDesktopView": {
                "x-go-type": "Location",
                "type": "object",
                "description": "Image asset anchored to a named location within an organization theme.",
                "required": [
                  "svg",
                  "location"
                ],
                "properties": {
                  "svg": {
                    "type": "string",
                    "description": "SVG markup for the asset.",
                    "maxLength": 500
                  },
                  "location": {
                    "type": "string",
                    "description": "Named location of the asset (e.g. header, footer).",
                    "maxLength": 500
                  }
                }
              },
              "darkMobileView": {
                "x-go-type": "Location",
                "type": "object",
                "description": "Image asset anchored to a named location within an organization theme.",
                "required": [
                  "svg",
                  "location"
                ],
                "properties": {
                  "svg": {
                    "type": "string",
                    "description": "SVG markup for the asset.",
                    "maxLength": 500
                  },
                  "location": {
                    "type": "string",
                    "description": "Named location of the asset (e.g. header, footer).",
                    "maxLength": 500
                  }
                }
              }
            }
          },
          "vars": {
            "type": "object",
            "additionalProperties": true,
            "description": "Arbitrary theme variables keyed by name."
          }
        }
      },
      "DashboardPrefs": {
        "type": "object",
        "description": "Preferences specific to dashboard behavior.",
        "additionalProperties": true
      },
      "Links": {
        "type": "object",
        "x-internal": [
          "cloud"
        ],
        "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
        "properties": {
          "termsOfService": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the organization's Terms of Service page."
          },
          "privacy": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the organization's Privacy Policy page."
          },
          "support": {
            "type": "object",
            "additionalProperties": {
              "type": "string",
              "maxLength": 2048
            },
            "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
          },
          "social": {
            "x-go-type": "Social",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "linkedin": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's LinkedIn profile.",
                "x-go-name": "LinkedIn"
              },
              "x": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's X (formerly Twitter) profile.",
                "x-go-name": "X"
              },
              "youtube": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's YouTube channel.",
                "x-go-name": "YouTube"
              }
            }
          }
        }
      },
      "Social": {
        "type": "object",
        "x-internal": [
          "cloud"
        ],
        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
        "properties": {
          "linkedin": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the organization's LinkedIn profile.",
            "x-go-name": "LinkedIn"
          },
          "x": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the organization's X (formerly Twitter) profile.",
            "x-go-name": "X"
          },
          "youtube": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the organization's YouTube channel.",
            "x-go-name": "YouTube"
          }
        }
      },
      "CarouselSlide": {
        "type": "object",
        "x-internal": [
          "cloud"
        ],
        "description": "A single slide in the auth-page feature carousel.",
        "required": [
          "imageUrl",
          "title",
          "description"
        ],
        "properties": {
          "imageUrl": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "URL of the slide image asset.",
            "x-go-name": "ImageURL"
          },
          "title": {
            "type": "string",
            "maxLength": 500,
            "description": "Slide title."
          },
          "description": {
            "type": "string",
            "maxLength": 2048,
            "description": "Slide description text."
          }
        }
      },
      "FAQ": {
        "type": "object",
        "x-internal": [
          "cloud"
        ],
        "description": "A single question/answer pair for the auth-page FAQ section.",
        "required": [
          "question",
          "answer"
        ],
        "properties": {
          "question": {
            "type": "string",
            "maxLength": 500,
            "description": "The question text."
          },
          "answer": {
            "type": "string",
            "maxLength": 5000,
            "description": "The answer text."
          }
        }
      },
      "AuthBranding": {
        "type": "object",
        "x-internal": [
          "cloud"
        ],
        "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
        "properties": {
          "carousel": {
            "type": "array",
            "description": "Ordered slides rendered in the auth-page feature carousel.",
            "items": {
              "type": "object",
              "x-internal": [
                "cloud"
              ],
              "description": "A single slide in the auth-page feature carousel.",
              "required": [
                "imageUrl",
                "title",
                "description"
              ],
              "properties": {
                "imageUrl": {
                  "type": "string",
                  "format": "uri",
                  "maxLength": 2048,
                  "description": "URL of the slide image asset.",
                  "x-go-name": "ImageURL"
                },
                "title": {
                  "type": "string",
                  "maxLength": 500,
                  "description": "Slide title."
                },
                "description": {
                  "type": "string",
                  "maxLength": 2048,
                  "description": "Slide description text."
                }
              }
            }
          },
          "faqs": {
            "type": "array",
            "description": "FAQ entries rendered on the auth pages.",
            "items": {
              "type": "object",
              "x-internal": [
                "cloud"
              ],
              "description": "A single question/answer pair for the auth-page FAQ section.",
              "required": [
                "question",
                "answer"
              ],
              "properties": {
                "question": {
                  "type": "string",
                  "maxLength": 500,
                  "description": "The question text."
                },
                "answer": {
                  "type": "string",
                  "maxLength": 5000,
                  "description": "The answer text."
                }
              }
            }
          }
        }
      },
      "Preferences": {
        "type": "object",
        "description": "Organization-level user experience preferences.",
        "required": [
          "theme",
          "dashboard"
        ],
        "properties": {
          "theme": {
            "x-go-type": "Theme",
            "type": "object",
            "description": "UI theme configured for an organization.",
            "required": [
              "id",
              "logo"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Theme identifier.",
                "format": "uuid",
                "maxLength": 36
              },
              "logo": {
                "x-go-type": "Logo",
                "type": "object",
                "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                "required": [
                  "desktopView",
                  "mobileView",
                  "darkDesktopView",
                  "darkMobileView"
                ],
                "properties": {
                  "desktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "mobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkDesktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkMobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  }
                }
              },
              "vars": {
                "type": "object",
                "additionalProperties": true,
                "description": "Arbitrary theme variables keyed by name."
              }
            }
          },
          "dashboard": {
            "x-go-type": "DashboardPrefs",
            "type": "object",
            "description": "Preferences specific to dashboard behavior.",
            "additionalProperties": true
          },
          "authBranding": {
            "x-go-type": "AuthBranding",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "carousel": {
                "type": "array",
                "description": "Ordered slides rendered in the auth-page feature carousel.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single slide in the auth-page feature carousel.",
                  "required": [
                    "imageUrl",
                    "title",
                    "description"
                  ],
                  "properties": {
                    "imageUrl": {
                      "type": "string",
                      "format": "uri",
                      "maxLength": 2048,
                      "description": "URL of the slide image asset.",
                      "x-go-name": "ImageURL"
                    },
                    "title": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "Slide title."
                    },
                    "description": {
                      "type": "string",
                      "maxLength": 2048,
                      "description": "Slide description text."
                    }
                  }
                }
              },
              "faqs": {
                "type": "array",
                "description": "FAQ entries rendered on the auth pages.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single question/answer pair for the auth-page FAQ section.",
                  "required": [
                    "question",
                    "answer"
                  ],
                  "properties": {
                    "question": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "The question text."
                    },
                    "answer": {
                      "type": "string",
                      "maxLength": 5000,
                      "description": "The answer text."
                    }
                  }
                }
              }
            }
          },
          "links": {
            "x-go-type": "Links",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "termsOfService": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Terms of Service page."
              },
              "privacy": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Privacy Policy page."
              },
              "support": {
                "type": "object",
                "additionalProperties": {
                  "type": "string",
                  "maxLength": 2048
                },
                "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
              },
              "social": {
                "x-go-type": "Social",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "linkedin": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's LinkedIn profile.",
                    "x-go-name": "LinkedIn"
                  },
                  "x": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's X (formerly Twitter) profile.",
                    "x-go-name": "X"
                  },
                  "youtube": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's YouTube channel.",
                    "x-go-name": "YouTube"
                  }
                }
              }
            }
          },
          "showAuthCarousel": {
            "type": "boolean",
            "default": true,
            "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
          },
          "schedulePause": {
            "x-go-type": "SchedulePause",
            "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "paused": {
                "type": "boolean",
                "description": "Whether every schedule in the organization is paused."
              },
              "reason": {
                "type": "string",
                "maxLength": 1000,
                "description": "Reason given for the pause. Cleared when the pause is lifted."
              },
              "pausedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
              },
              "pausedBy": {
                "type": "string",
                "maxLength": 255,
                "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
              }
            }
          },
          "riskDefaults": {
            "x-go-type": "RiskDefaults",
            "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "platforms"
            ],
            "properties": {
              "platforms": {
                "x-go-type": "RiskDefaultsPlatforms",
                "type": "object",
                "additionalProperties": false,
                "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                "properties": {
                  "linkedin": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "x": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "bluesky": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "reddit": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "hn": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "slack": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "github": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  }
                }
              },
              "updatedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the map last changed. Server-managed."
              },
              "updatedBy": {
                "type": "string",
                "maxLength": 255,
                "description": "Identity that last changed the map. Server-managed."
              }
            }
          },
          "hostedRuns": {
            "x-go-type": "HostedRunsPreference",
            "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "enabled"
            ],
            "properties": {
              "enabled": {
                "type": "boolean",
                "default": true,
                "description": "Whether hosted runners may run the organization's schedules."
              }
            }
          }
        }
      },
      "HostedRunsPreference": {
        "type": "object",
        "additionalProperties": false,
        "description": "Organization-wide switch for hosted runners, stored in organization.metadata.preferences under `hostedRuns`. While `enabled` is false no hosted runner takes a schedule of the organization, and a schedule whose `placement` is `account` runs on a client computer as if its fallback wait had passed. Turning it off also ends live hosted claims and refuses their run tokens at once; a refused runner stops at its next call. A computer may claim the occurrence at once, with no wait for the lease end. Unset reads as enabled. The plan still decides whether the organization may use hosted runs at all (the `HostedSending` and `HostedReadings` features); this switch only turns them off. Only organization admins may change it. Carries no server-recorded field, so the payload and the read are the same schema.",
        "required": [
          "enabled"
        ],
        "properties": {
          "enabled": {
            "type": "boolean",
            "default": true,
            "description": "Whether hosted runners may run the organization's schedules."
          }
        }
      },
      "SchedulePause": {
        "type": "object",
        "additionalProperties": false,
        "description": "Organization-wide pause of scheduled work, stored in organization.metadata.preferences. While `paused` is true no schedule in the organization is claimed. Set or lift it by updating the organization's preferences, or alone through updateOrgSchedulePause. Unset is treated as not paused. Lifting the pause (`paused` false) clears `reason`, `pausedAt` and `pausedBy` on the server, so a stored `paused` false never carries a stale pause time or identity.",
        "properties": {
          "paused": {
            "type": "boolean",
            "description": "Whether every schedule in the organization is paused."
          },
          "reason": {
            "type": "string",
            "maxLength": 1000,
            "description": "Reason given for the pause. Cleared when the pause is lifted."
          },
          "pausedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
          },
          "pausedBy": {
            "type": "string",
            "maxLength": 255,
            "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
          }
        }
      },
      "SchedulePausePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Client-settable organization pause. Carries only `paused` and `reason`; `pausedAt` and `pausedBy` are recorded by the server and refused here. `paused` is required whenever `schedulePause` is sent, so a write can never lift the pause by omission.",
        "required": [
          "paused"
        ],
        "properties": {
          "paused": {
            "type": "boolean",
            "description": "Whether every schedule in the organization is paused."
          },
          "reason": {
            "type": "string",
            "maxLength": 1000,
            "description": "Reason given for the pause. Cleared when the pause is lifted."
          }
        }
      },
      "RiskDefaultsPlatforms": {
        "type": "object",
        "additionalProperties": false,
        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
        "properties": {
          "linkedin": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "x": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "bluesky": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "reddit": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "hn": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "slack": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "github": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          }
        }
      },
      "RiskDefaults": {
        "type": "object",
        "additionalProperties": false,
        "description": "The organization's Risk Profile preset per platform, stored in organization.metadata.preferences under `riskDefaults`: \"LinkedIn runs cautious for every profile\". Every client that runs the organization's work reads it, so a choice made on one computer holds on all of them. A platform absent from `platforms` has no choice of its own, and its profiles fall through to their own choice or to the account default. Where a platform's choice and a profile's own choice both exist, the client applies the more careful of the two; a per-profile, per-platform binding still overrides both. Set it by updating the organization's preferences; there is no route of its own. Unset is treated as no platform having a choice. Each preset is a Posture value; each key is a Platform value (v1beta3/platform), as pinned by validation/platform_contract_test.go.",
        "required": [
          "platforms"
        ],
        "properties": {
          "platforms": {
            "x-go-type": "RiskDefaultsPlatforms",
            "type": "object",
            "additionalProperties": false,
            "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
            "properties": {
              "linkedin": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "x": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "bluesky": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "reddit": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "hn": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "slack": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "github": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              }
            }
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the map last changed. Server-managed."
          },
          "updatedBy": {
            "type": "string",
            "maxLength": 255,
            "description": "Identity that last changed the map. Server-managed."
          }
        }
      },
      "RiskDefaultsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Client-settable organization Risk Profile defaults: the member a client sends under `riskDefaults` in an organization preferences write. Carries only `platforms`, the whole map, which replaces the stored one; a client reads the map, changes one platform and sends it back under the read's ETag. `updatedAt` and `updatedBy` are recorded by the server and refused here. Only organization admins may change it, as with the schedule pause.",
        "required": [
          "platforms"
        ],
        "properties": {
          "platforms": {
            "x-go-type": "RiskDefaultsPlatforms",
            "type": "object",
            "additionalProperties": false,
            "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
            "properties": {
              "linkedin": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "x": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "bluesky": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "reddit": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "hn": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "slack": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              },
              "github": {
                "x-go-type": "*posturev1beta3.Posture",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/posture",
                  "name": "posturev1beta3"
                },
                "$schema": "http://json-schema.org/draft-07/schema#",
                "title": "Posture Schema",
                "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                "type": "string",
                "enum": [
                  "cautious",
                  "standard",
                  "brisk"
                ]
              }
            }
          }
        }
      },
      "PreferencesPayload": {
        "type": "object",
        "description": "Client-settable organization preferences. Identical to Preferences except that schedulePause is SchedulePausePayload and riskDefaults is RiskDefaultsPayload.",
        "required": [
          "theme",
          "dashboard"
        ],
        "properties": {
          "theme": {
            "x-go-type": "Theme",
            "type": "object",
            "description": "UI theme configured for an organization.",
            "required": [
              "id",
              "logo"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Theme identifier.",
                "format": "uuid",
                "maxLength": 36
              },
              "logo": {
                "x-go-type": "Logo",
                "type": "object",
                "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                "required": [
                  "desktopView",
                  "mobileView",
                  "darkDesktopView",
                  "darkMobileView"
                ],
                "properties": {
                  "desktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "mobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkDesktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkMobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  }
                }
              },
              "vars": {
                "type": "object",
                "additionalProperties": true,
                "description": "Arbitrary theme variables keyed by name."
              }
            }
          },
          "dashboard": {
            "x-go-type": "DashboardPrefs",
            "type": "object",
            "description": "Preferences specific to dashboard behavior.",
            "additionalProperties": true
          },
          "authBranding": {
            "x-go-type": "AuthBranding",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "carousel": {
                "type": "array",
                "description": "Ordered slides rendered in the auth-page feature carousel.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single slide in the auth-page feature carousel.",
                  "required": [
                    "imageUrl",
                    "title",
                    "description"
                  ],
                  "properties": {
                    "imageUrl": {
                      "type": "string",
                      "format": "uri",
                      "maxLength": 2048,
                      "description": "URL of the slide image asset.",
                      "x-go-name": "ImageURL"
                    },
                    "title": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "Slide title."
                    },
                    "description": {
                      "type": "string",
                      "maxLength": 2048,
                      "description": "Slide description text."
                    }
                  }
                }
              },
              "faqs": {
                "type": "array",
                "description": "FAQ entries rendered on the auth pages.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single question/answer pair for the auth-page FAQ section.",
                  "required": [
                    "question",
                    "answer"
                  ],
                  "properties": {
                    "question": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "The question text."
                    },
                    "answer": {
                      "type": "string",
                      "maxLength": 5000,
                      "description": "The answer text."
                    }
                  }
                }
              }
            }
          },
          "links": {
            "x-go-type": "Links",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "termsOfService": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Terms of Service page."
              },
              "privacy": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Privacy Policy page."
              },
              "support": {
                "type": "object",
                "additionalProperties": {
                  "type": "string",
                  "maxLength": 2048
                },
                "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
              },
              "social": {
                "x-go-type": "Social",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "linkedin": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's LinkedIn profile.",
                    "x-go-name": "LinkedIn"
                  },
                  "x": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's X (formerly Twitter) profile.",
                    "x-go-name": "X"
                  },
                  "youtube": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's YouTube channel.",
                    "x-go-name": "YouTube"
                  }
                }
              }
            }
          },
          "showAuthCarousel": {
            "type": "boolean",
            "default": true,
            "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
          },
          "schedulePause": {
            "x-go-type": "SchedulePausePayload",
            "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "paused"
            ],
            "properties": {
              "paused": {
                "type": "boolean",
                "description": "Whether every schedule in the organization is paused."
              },
              "reason": {
                "type": "string",
                "maxLength": 1000,
                "description": "Reason given for the pause. Cleared when the pause is lifted."
              }
            }
          },
          "riskDefaults": {
            "x-go-type": "RiskDefaultsPayload",
            "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "platforms"
            ],
            "properties": {
              "platforms": {
                "x-go-type": "RiskDefaultsPlatforms",
                "type": "object",
                "additionalProperties": false,
                "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                "properties": {
                  "linkedin": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "x": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "bluesky": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "reddit": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "hn": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "slack": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "github": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  }
                }
              }
            }
          },
          "hostedRuns": {
            "x-go-type": "HostedRunsPreference",
            "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "enabled"
            ],
            "properties": {
              "enabled": {
                "type": "boolean",
                "default": true,
                "description": "Whether hosted runners may run the organization's schedules."
              }
            }
          }
        }
      },
      "PreferencesPatchPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Partial update of organization preferences (patchOrgPreferences). Every member is optional: a present member replaces that member of the stored preferences as a whole, and an omitted member stays unchanged. Members are those of PreferencesPayload, with the same schemas, and may not be null.",
        "properties": {
          "theme": {
            "x-go-type": "Theme",
            "type": "object",
            "description": "UI theme configured for an organization.",
            "required": [
              "id",
              "logo"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Theme identifier.",
                "format": "uuid",
                "maxLength": 36
              },
              "logo": {
                "x-go-type": "Logo",
                "type": "object",
                "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                "required": [
                  "desktopView",
                  "mobileView",
                  "darkDesktopView",
                  "darkMobileView"
                ],
                "properties": {
                  "desktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "mobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkDesktopView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  },
                  "darkMobileView": {
                    "x-go-type": "Location",
                    "type": "object",
                    "description": "Image asset anchored to a named location within an organization theme.",
                    "required": [
                      "svg",
                      "location"
                    ],
                    "properties": {
                      "svg": {
                        "type": "string",
                        "description": "SVG markup for the asset.",
                        "maxLength": 500
                      },
                      "location": {
                        "type": "string",
                        "description": "Named location of the asset (e.g. header, footer).",
                        "maxLength": 500
                      }
                    }
                  }
                }
              },
              "vars": {
                "type": "object",
                "additionalProperties": true,
                "description": "Arbitrary theme variables keyed by name."
              }
            }
          },
          "dashboard": {
            "x-go-type": "DashboardPrefs",
            "type": "object",
            "description": "Preferences specific to dashboard behavior.",
            "additionalProperties": true
          },
          "authBranding": {
            "x-go-type": "AuthBranding",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "carousel": {
                "type": "array",
                "description": "Ordered slides rendered in the auth-page feature carousel.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single slide in the auth-page feature carousel.",
                  "required": [
                    "imageUrl",
                    "title",
                    "description"
                  ],
                  "properties": {
                    "imageUrl": {
                      "type": "string",
                      "format": "uri",
                      "maxLength": 2048,
                      "description": "URL of the slide image asset.",
                      "x-go-name": "ImageURL"
                    },
                    "title": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "Slide title."
                    },
                    "description": {
                      "type": "string",
                      "maxLength": 2048,
                      "description": "Slide description text."
                    }
                  }
                }
              },
              "faqs": {
                "type": "array",
                "description": "FAQ entries rendered on the auth pages.",
                "items": {
                  "type": "object",
                  "x-internal": [
                    "cloud"
                  ],
                  "description": "A single question/answer pair for the auth-page FAQ section.",
                  "required": [
                    "question",
                    "answer"
                  ],
                  "properties": {
                    "question": {
                      "type": "string",
                      "maxLength": 500,
                      "description": "The question text."
                    },
                    "answer": {
                      "type": "string",
                      "maxLength": 5000,
                      "description": "The answer text."
                    }
                  }
                }
              }
            }
          },
          "links": {
            "x-go-type": "Links",
            "type": "object",
            "x-internal": [
              "cloud"
            ],
            "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
            "properties": {
              "termsOfService": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Terms of Service page."
              },
              "privacy": {
                "type": "string",
                "format": "uri",
                "maxLength": 2048,
                "description": "URL of the organization's Privacy Policy page."
              },
              "support": {
                "type": "object",
                "additionalProperties": {
                  "type": "string",
                  "maxLength": 2048
                },
                "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
              },
              "social": {
                "x-go-type": "Social",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "linkedin": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's LinkedIn profile.",
                    "x-go-name": "LinkedIn"
                  },
                  "x": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's X (formerly Twitter) profile.",
                    "x-go-name": "X"
                  },
                  "youtube": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's YouTube channel.",
                    "x-go-name": "YouTube"
                  }
                }
              }
            }
          },
          "showAuthCarousel": {
            "type": "boolean",
            "description": "Whether the feature carousel renders on the organization's auth pages. Omitted keeps the stored value."
          },
          "schedulePause": {
            "x-go-type": "SchedulePausePayload",
            "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitted keeps the current pause unchanged; it does not lift the pause.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "paused"
            ],
            "properties": {
              "paused": {
                "type": "boolean",
                "description": "Whether every schedule in the organization is paused."
              },
              "reason": {
                "type": "string",
                "maxLength": 1000,
                "description": "Reason given for the pause. Cleared when the pause is lifted."
              }
            }
          },
          "riskDefaults": {
            "x-go-type": "RiskDefaultsPayload",
            "description": "The organization's Risk Profile preset per platform, replaced as a whole when present. Changing it requires organization admin; a write from anyone else that changes it is refused with 403. Omitted keeps the current value unchanged.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "platforms"
            ],
            "properties": {
              "platforms": {
                "x-go-type": "RiskDefaultsPlatforms",
                "type": "object",
                "additionalProperties": false,
                "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                "properties": {
                  "linkedin": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "x": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "bluesky": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "reddit": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "hn": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "slack": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "github": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  }
                }
              }
            }
          },
          "hostedRuns": {
            "x-go-type": "HostedRunsPreference",
            "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitted keeps the current value unchanged.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "enabled"
            ],
            "properties": {
              "enabled": {
                "type": "boolean",
                "default": true,
                "description": "Whether hosted runners may run the organization's schedules."
              }
            }
          }
        }
      },
      "OrgMetadata": {
        "type": "object",
        "description": "Free-form metadata associated with an organization, including preferences.",
        "required": [
          "preferences"
        ],
        "properties": {
          "preferences": {
            "x-go-type": "Preferences",
            "type": "object",
            "description": "Organization-level user experience preferences.",
            "required": [
              "theme",
              "dashboard"
            ],
            "properties": {
              "theme": {
                "x-go-type": "Theme",
                "type": "object",
                "description": "UI theme configured for an organization.",
                "required": [
                  "id",
                  "logo"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Theme identifier.",
                    "format": "uuid",
                    "maxLength": 36
                  },
                  "logo": {
                    "x-go-type": "Logo",
                    "type": "object",
                    "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                    "required": [
                      "desktopView",
                      "mobileView",
                      "darkDesktopView",
                      "darkMobileView"
                    ],
                    "properties": {
                      "desktopView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "mobileView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "darkDesktopView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "darkMobileView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      }
                    }
                  },
                  "vars": {
                    "type": "object",
                    "additionalProperties": true,
                    "description": "Arbitrary theme variables keyed by name."
                  }
                }
              },
              "dashboard": {
                "x-go-type": "DashboardPrefs",
                "type": "object",
                "description": "Preferences specific to dashboard behavior.",
                "additionalProperties": true
              },
              "authBranding": {
                "x-go-type": "AuthBranding",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "carousel": {
                    "type": "array",
                    "description": "Ordered slides rendered in the auth-page feature carousel.",
                    "items": {
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "A single slide in the auth-page feature carousel.",
                      "required": [
                        "imageUrl",
                        "title",
                        "description"
                      ],
                      "properties": {
                        "imageUrl": {
                          "type": "string",
                          "format": "uri",
                          "maxLength": 2048,
                          "description": "URL of the slide image asset.",
                          "x-go-name": "ImageURL"
                        },
                        "title": {
                          "type": "string",
                          "maxLength": 500,
                          "description": "Slide title."
                        },
                        "description": {
                          "type": "string",
                          "maxLength": 2048,
                          "description": "Slide description text."
                        }
                      }
                    }
                  },
                  "faqs": {
                    "type": "array",
                    "description": "FAQ entries rendered on the auth pages.",
                    "items": {
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "A single question/answer pair for the auth-page FAQ section.",
                      "required": [
                        "question",
                        "answer"
                      ],
                      "properties": {
                        "question": {
                          "type": "string",
                          "maxLength": 500,
                          "description": "The question text."
                        },
                        "answer": {
                          "type": "string",
                          "maxLength": 5000,
                          "description": "The answer text."
                        }
                      }
                    }
                  }
                }
              },
              "links": {
                "x-go-type": "Links",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "termsOfService": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's Terms of Service page."
                  },
                  "privacy": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's Privacy Policy page."
                  },
                  "support": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "string",
                      "maxLength": 2048
                    },
                    "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                  },
                  "social": {
                    "x-go-type": "Social",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "linkedin": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's LinkedIn profile.",
                        "x-go-name": "LinkedIn"
                      },
                      "x": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's X (formerly Twitter) profile.",
                        "x-go-name": "X"
                      },
                      "youtube": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's YouTube channel.",
                        "x-go-name": "YouTube"
                      }
                    }
                  }
                }
              },
              "showAuthCarousel": {
                "type": "boolean",
                "default": true,
                "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
              },
              "schedulePause": {
                "x-go-type": "SchedulePause",
                "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                "type": "object",
                "additionalProperties": false,
                "properties": {
                  "paused": {
                    "type": "boolean",
                    "description": "Whether every schedule in the organization is paused."
                  },
                  "reason": {
                    "type": "string",
                    "maxLength": 1000,
                    "description": "Reason given for the pause. Cleared when the pause is lifted."
                  },
                  "pausedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                  },
                  "pausedBy": {
                    "type": "string",
                    "maxLength": 255,
                    "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                  }
                }
              },
              "riskDefaults": {
                "x-go-type": "RiskDefaults",
                "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "platforms"
                ],
                "properties": {
                  "platforms": {
                    "x-go-type": "RiskDefaultsPlatforms",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                    "properties": {
                      "linkedin": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "x": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "bluesky": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "reddit": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "hn": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "slack": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "github": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      }
                    }
                  },
                  "updatedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the map last changed. Server-managed."
                  },
                  "updatedBy": {
                    "type": "string",
                    "maxLength": 255,
                    "description": "Identity that last changed the map. Server-managed."
                  }
                }
              },
              "hostedRuns": {
                "x-go-type": "HostedRunsPreference",
                "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "enabled"
                ],
                "properties": {
                  "enabled": {
                    "type": "boolean",
                    "default": true,
                    "description": "Whether hosted runners may run the organization's schedules."
                  }
                }
              }
            }
          }
        }
      },
      "Organization": {
        "$id": "https://schemas.meshery.io/organization.yaml",
        "$schema": "http://json-schema.org/draft-07/schema#",
        "description": "An organization in Meshery Cloud. Organizations are the top-level tenancy boundary and own teams, workspaces, environments, designs, and other resources. Learn more at https://docs.meshery.io/concepts/logical/organizations",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "name",
          "country",
          "region",
          "description",
          "owner",
          "metadata",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Organization ID.",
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
            "description": "Name of the organization.",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name"
            }
          },
          "country": {
            "type": "string",
            "description": "Country of the organization.",
            "maxLength": 500,
            "x-oapi-codegen-extra-tags": {
              "db": "country",
              "json": "country"
            }
          },
          "region": {
            "type": "string",
            "description": "Region of the organization.",
            "maxLength": 500,
            "x-oapi-codegen-extra-tags": {
              "db": "region",
              "json": "region"
            }
          },
          "description": {
            "type": "string",
            "description": "Description of the organization.",
            "maxLength": 5000,
            "x-oapi-codegen-extra-tags": {
              "db": "description",
              "json": "description"
            }
          },
          "owner": {
            "description": "Owner user ID of the organization.",
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "owner"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Free-form metadata associated with the organization, including preferences.",
            "x-go-type": "OrgMetadata",
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata"
            }
          },
          "domain": {
            "type": "string",
            "nullable": true,
            "description": "Domain of the organization.",
            "maxLength": 500,
            "x-oapi-codegen-extra-tags": {
              "db": "domain",
              "json": "domain,omitempty"
            }
          },
          "createdAt": {
            "description": "Timestamp when the organization was created.",
            "type": "string",
            "format": "date-time",
            "x-go-type": "time.Time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt"
            }
          },
          "updatedAt": {
            "description": "Timestamp when the organization was last updated.",
            "type": "string",
            "format": "date-time",
            "x-go-type": "time.Time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            }
          },
          "deletedAt": {
            "description": "Timestamp when the organization was soft-deleted. Null while the organization is active.",
            "type": "string",
            "format": "date-time",
            "x-go-type": "core.NullTime",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt,omitempty"
            }
          }
        }
      },
      "AvailableOrganization": {
        "type": "object",
        "description": "Organization listing record used in list and get responses.",
        "additionalProperties": false,
        "properties": {
          "id": {
            "description": "Organization ID.",
            "x-go-name": "ID",
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "name": {
            "description": "Name of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "description": {
            "description": "Description of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "country": {
            "description": "Country of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "region": {
            "description": "Region of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "domain": {
            "description": "Custom domain assigned to the organization, when configured.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "owner": {
            "description": "Display name of the organization owner.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "metadata": {
            "x-go-type": "OrgMetadata",
            "type": "object",
            "description": "Free-form metadata associated with an organization, including preferences.",
            "required": [
              "preferences"
            ],
            "properties": {
              "preferences": {
                "x-go-type": "Preferences",
                "type": "object",
                "description": "Organization-level user experience preferences.",
                "required": [
                  "theme",
                  "dashboard"
                ],
                "properties": {
                  "theme": {
                    "x-go-type": "Theme",
                    "type": "object",
                    "description": "UI theme configured for an organization.",
                    "required": [
                      "id",
                      "logo"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Theme identifier.",
                        "format": "uuid",
                        "maxLength": 36
                      },
                      "logo": {
                        "x-go-type": "Logo",
                        "type": "object",
                        "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                        "required": [
                          "desktopView",
                          "mobileView",
                          "darkDesktopView",
                          "darkMobileView"
                        ],
                        "properties": {
                          "desktopView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "mobileView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "darkDesktopView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          },
                          "darkMobileView": {
                            "x-go-type": "Location",
                            "type": "object",
                            "description": "Image asset anchored to a named location within an organization theme.",
                            "required": [
                              "svg",
                              "location"
                            ],
                            "properties": {
                              "svg": {
                                "type": "string",
                                "description": "SVG markup for the asset.",
                                "maxLength": 500
                              },
                              "location": {
                                "type": "string",
                                "description": "Named location of the asset (e.g. header, footer).",
                                "maxLength": 500
                              }
                            }
                          }
                        }
                      },
                      "vars": {
                        "type": "object",
                        "additionalProperties": true,
                        "description": "Arbitrary theme variables keyed by name."
                      }
                    }
                  },
                  "dashboard": {
                    "x-go-type": "DashboardPrefs",
                    "type": "object",
                    "description": "Preferences specific to dashboard behavior.",
                    "additionalProperties": true
                  },
                  "authBranding": {
                    "x-go-type": "AuthBranding",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "carousel": {
                        "type": "array",
                        "description": "Ordered slides rendered in the auth-page feature carousel.",
                        "items": {
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "A single slide in the auth-page feature carousel.",
                          "required": [
                            "imageUrl",
                            "title",
                            "description"
                          ],
                          "properties": {
                            "imageUrl": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the slide image asset.",
                              "x-go-name": "ImageURL"
                            },
                            "title": {
                              "type": "string",
                              "maxLength": 500,
                              "description": "Slide title."
                            },
                            "description": {
                              "type": "string",
                              "maxLength": 2048,
                              "description": "Slide description text."
                            }
                          }
                        }
                      },
                      "faqs": {
                        "type": "array",
                        "description": "FAQ entries rendered on the auth pages.",
                        "items": {
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "A single question/answer pair for the auth-page FAQ section.",
                          "required": [
                            "question",
                            "answer"
                          ],
                          "properties": {
                            "question": {
                              "type": "string",
                              "maxLength": 500,
                              "description": "The question text."
                            },
                            "answer": {
                              "type": "string",
                              "maxLength": 5000,
                              "description": "The answer text."
                            }
                          }
                        }
                      }
                    }
                  },
                  "links": {
                    "x-go-type": "Links",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "termsOfService": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's Terms of Service page."
                      },
                      "privacy": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's Privacy Policy page."
                      },
                      "support": {
                        "type": "object",
                        "additionalProperties": {
                          "type": "string",
                          "maxLength": 2048
                        },
                        "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                      },
                      "social": {
                        "x-go-type": "Social",
                        "type": "object",
                        "x-internal": [
                          "cloud"
                        ],
                        "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                        "properties": {
                          "linkedin": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's LinkedIn profile.",
                            "x-go-name": "LinkedIn"
                          },
                          "x": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's X (formerly Twitter) profile.",
                            "x-go-name": "X"
                          },
                          "youtube": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 2048,
                            "description": "URL of the organization's YouTube channel.",
                            "x-go-name": "YouTube"
                          }
                        }
                      }
                    }
                  },
                  "showAuthCarousel": {
                    "type": "boolean",
                    "default": true,
                    "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                  },
                  "schedulePause": {
                    "x-go-type": "SchedulePause",
                    "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                    "type": "object",
                    "additionalProperties": false,
                    "properties": {
                      "paused": {
                        "type": "boolean",
                        "description": "Whether every schedule in the organization is paused."
                      },
                      "reason": {
                        "type": "string",
                        "maxLength": 1000,
                        "description": "Reason given for the pause. Cleared when the pause is lifted."
                      },
                      "pausedAt": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                      },
                      "pausedBy": {
                        "type": "string",
                        "maxLength": 255,
                        "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                      }
                    }
                  },
                  "riskDefaults": {
                    "x-go-type": "RiskDefaults",
                    "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "platforms"
                    ],
                    "properties": {
                      "platforms": {
                        "x-go-type": "RiskDefaultsPlatforms",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                        "properties": {
                          "linkedin": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "x": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "bluesky": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "reddit": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "hn": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "slack": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "github": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          }
                        }
                      },
                      "updatedAt": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Time the map last changed. Server-managed."
                      },
                      "updatedBy": {
                        "type": "string",
                        "maxLength": 255,
                        "description": "Identity that last changed the map. Server-managed."
                      }
                    }
                  },
                  "hostedRuns": {
                    "x-go-type": "HostedRunsPreference",
                    "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "enabled"
                    ],
                    "properties": {
                      "enabled": {
                        "type": "boolean",
                        "default": true,
                        "description": "Whether hosted runners may run the organization's schedules."
                      }
                    }
                  }
                }
              }
            }
          },
          "createdAt": {
            "description": "Timestamp when the organization was created.",
            "x-oapi-codegen-extra-tags": {
              "json": "createdAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the organization was last updated.",
            "x-oapi-codegen-extra-tags": {
              "json": "updatedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the organization was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "json": "deletedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type": "sql.NullTime",
            "x-go-type-import": {
              "path": "database/sql"
            },
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "OrganizationsPage": {
        "type": "object",
        "description": "Paginated list of organizations.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "organizations": {
            "type": "array",
            "description": "Organizations in this page.",
            "items": {
              "type": "object",
              "description": "Organization listing record used in list and get responses.",
              "additionalProperties": false,
              "properties": {
                "id": {
                  "description": "Organization ID.",
                  "x-go-name": "ID",
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "description": "Name of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "country": {
                  "description": "Country of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "region": {
                  "description": "Region of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "domain": {
                  "description": "Custom domain assigned to the organization, when configured.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "owner": {
                  "description": "Display name of the organization owner.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "metadata": {
                  "x-go-type": "OrgMetadata",
                  "type": "object",
                  "description": "Free-form metadata associated with an organization, including preferences.",
                  "required": [
                    "preferences"
                  ],
                  "properties": {
                    "preferences": {
                      "x-go-type": "Preferences",
                      "type": "object",
                      "description": "Organization-level user experience preferences.",
                      "required": [
                        "theme",
                        "dashboard"
                      ],
                      "properties": {
                        "theme": {
                          "x-go-type": "Theme",
                          "type": "object",
                          "description": "UI theme configured for an organization.",
                          "required": [
                            "id",
                            "logo"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Theme identifier.",
                              "format": "uuid",
                              "maxLength": 36
                            },
                            "logo": {
                              "x-go-type": "Logo",
                              "type": "object",
                              "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                              "required": [
                                "desktopView",
                                "mobileView",
                                "darkDesktopView",
                                "darkMobileView"
                              ],
                              "properties": {
                                "desktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "mobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkDesktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkMobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                }
                              }
                            },
                            "vars": {
                              "type": "object",
                              "additionalProperties": true,
                              "description": "Arbitrary theme variables keyed by name."
                            }
                          }
                        },
                        "dashboard": {
                          "x-go-type": "DashboardPrefs",
                          "type": "object",
                          "description": "Preferences specific to dashboard behavior.",
                          "additionalProperties": true
                        },
                        "authBranding": {
                          "x-go-type": "AuthBranding",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "carousel": {
                              "type": "array",
                              "description": "Ordered slides rendered in the auth-page feature carousel.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single slide in the auth-page feature carousel.",
                                "required": [
                                  "imageUrl",
                                  "title",
                                  "description"
                                ],
                                "properties": {
                                  "imageUrl": {
                                    "type": "string",
                                    "format": "uri",
                                    "maxLength": 2048,
                                    "description": "URL of the slide image asset.",
                                    "x-go-name": "ImageURL"
                                  },
                                  "title": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "Slide title."
                                  },
                                  "description": {
                                    "type": "string",
                                    "maxLength": 2048,
                                    "description": "Slide description text."
                                  }
                                }
                              }
                            },
                            "faqs": {
                              "type": "array",
                              "description": "FAQ entries rendered on the auth pages.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single question/answer pair for the auth-page FAQ section.",
                                "required": [
                                  "question",
                                  "answer"
                                ],
                                "properties": {
                                  "question": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "The question text."
                                  },
                                  "answer": {
                                    "type": "string",
                                    "maxLength": 5000,
                                    "description": "The answer text."
                                  }
                                }
                              }
                            }
                          }
                        },
                        "links": {
                          "x-go-type": "Links",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "termsOfService": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Terms of Service page."
                            },
                            "privacy": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Privacy Policy page."
                            },
                            "support": {
                              "type": "object",
                              "additionalProperties": {
                                "type": "string",
                                "maxLength": 2048
                              },
                              "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                            },
                            "social": {
                              "x-go-type": "Social",
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                              "properties": {
                                "linkedin": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's LinkedIn profile.",
                                  "x-go-name": "LinkedIn"
                                },
                                "x": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's X (formerly Twitter) profile.",
                                  "x-go-name": "X"
                                },
                                "youtube": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's YouTube channel.",
                                  "x-go-name": "YouTube"
                                }
                              }
                            }
                          }
                        },
                        "showAuthCarousel": {
                          "type": "boolean",
                          "default": true,
                          "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                        },
                        "schedulePause": {
                          "x-go-type": "SchedulePause",
                          "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                          "type": "object",
                          "additionalProperties": false,
                          "properties": {
                            "paused": {
                              "type": "boolean",
                              "description": "Whether every schedule in the organization is paused."
                            },
                            "reason": {
                              "type": "string",
                              "maxLength": 1000,
                              "description": "Reason given for the pause. Cleared when the pause is lifted."
                            },
                            "pausedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            },
                            "pausedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            }
                          }
                        },
                        "riskDefaults": {
                          "x-go-type": "RiskDefaults",
                          "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "platforms"
                          ],
                          "properties": {
                            "platforms": {
                              "x-go-type": "RiskDefaultsPlatforms",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                              "properties": {
                                "linkedin": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "x": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "bluesky": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "reddit": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "hn": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "slack": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "github": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                }
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the map last changed. Server-managed."
                            },
                            "updatedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that last changed the map. Server-managed."
                            }
                          }
                        },
                        "hostedRuns": {
                          "x-go-type": "HostedRunsPreference",
                          "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "enabled"
                          ],
                          "properties": {
                            "enabled": {
                              "type": "boolean",
                              "default": true,
                              "description": "Whether hosted runners may run the organization's schedules."
                            }
                          }
                        }
                      }
                    }
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the organization was created.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the organization was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the organization was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "deletedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "sql.NullTime",
                  "x-go-type-import": {
                    "path": "database/sql"
                  },
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "OrganizationSummary": {
        "type": "object",
        "description": "An organization as a hosted MCP tool returns it (each item of OrganizationSummaryPage, the `outputSchema` of getOrgs): its `id`, `name` and `description` only, the fields an organization selection `choices` item carries. A projection of AvailableOrganization that never carries the open invitation id, the custom domain, the owner, the location or the metadata a server may serve on the row.",
        "additionalProperties": false,
        "properties": {
          "id": {
            "description": "Organization ID.",
            "x-go-name": "ID",
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "name": {
            "description": "Name of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "description": {
            "description": "Description of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "OrganizationSummaryPage": {
        "type": "object",
        "description": "A page of organizations, each as an OrganizationSummary: the projection a hosted MCP tool returns for getOrgs.",
        "additionalProperties": false,
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0
          },
          "organizations": {
            "type": "array",
            "description": "Organizations in this page.",
            "items": {
              "x-go-type": "OrganizationSummary",
              "type": "object",
              "description": "An organization as a hosted MCP tool returns it (each item of OrganizationSummaryPage, the `outputSchema` of getOrgs): its `id`, `name` and `description` only, the fields an organization selection `choices` item carries. A projection of AvailableOrganization that never carries the open invitation id, the custom domain, the owner, the location or the metadata a server may serve on the row.",
              "additionalProperties": false,
              "properties": {
                "id": {
                  "description": "Organization ID.",
                  "x-go-name": "ID",
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "description": "Name of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "OrganizationPage": {
        "type": "object",
        "description": "Single-organization wrapper used by current meshery-cloud organization handlers.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "organizations": {
            "type": "array",
            "description": "Organizations returned in this single-item page wrapper.",
            "maxItems": 1,
            "items": {
              "type": "object",
              "description": "Organization listing record used in list and get responses.",
              "additionalProperties": false,
              "properties": {
                "id": {
                  "description": "Organization ID.",
                  "x-go-name": "ID",
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "description": "Name of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "country": {
                  "description": "Country of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "region": {
                  "description": "Region of the organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "domain": {
                  "description": "Custom domain assigned to the organization, when configured.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "owner": {
                  "description": "Display name of the organization owner.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "metadata": {
                  "x-go-type": "OrgMetadata",
                  "type": "object",
                  "description": "Free-form metadata associated with an organization, including preferences.",
                  "required": [
                    "preferences"
                  ],
                  "properties": {
                    "preferences": {
                      "x-go-type": "Preferences",
                      "type": "object",
                      "description": "Organization-level user experience preferences.",
                      "required": [
                        "theme",
                        "dashboard"
                      ],
                      "properties": {
                        "theme": {
                          "x-go-type": "Theme",
                          "type": "object",
                          "description": "UI theme configured for an organization.",
                          "required": [
                            "id",
                            "logo"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Theme identifier.",
                              "format": "uuid",
                              "maxLength": 36
                            },
                            "logo": {
                              "x-go-type": "Logo",
                              "type": "object",
                              "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                              "required": [
                                "desktopView",
                                "mobileView",
                                "darkDesktopView",
                                "darkMobileView"
                              ],
                              "properties": {
                                "desktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "mobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkDesktopView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "darkMobileView": {
                                  "x-go-type": "Location",
                                  "type": "object",
                                  "description": "Image asset anchored to a named location within an organization theme.",
                                  "required": [
                                    "svg",
                                    "location"
                                  ],
                                  "properties": {
                                    "svg": {
                                      "type": "string",
                                      "description": "SVG markup for the asset.",
                                      "maxLength": 500
                                    },
                                    "location": {
                                      "type": "string",
                                      "description": "Named location of the asset (e.g. header, footer).",
                                      "maxLength": 500
                                    }
                                  }
                                }
                              }
                            },
                            "vars": {
                              "type": "object",
                              "additionalProperties": true,
                              "description": "Arbitrary theme variables keyed by name."
                            }
                          }
                        },
                        "dashboard": {
                          "x-go-type": "DashboardPrefs",
                          "type": "object",
                          "description": "Preferences specific to dashboard behavior.",
                          "additionalProperties": true
                        },
                        "authBranding": {
                          "x-go-type": "AuthBranding",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "carousel": {
                              "type": "array",
                              "description": "Ordered slides rendered in the auth-page feature carousel.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single slide in the auth-page feature carousel.",
                                "required": [
                                  "imageUrl",
                                  "title",
                                  "description"
                                ],
                                "properties": {
                                  "imageUrl": {
                                    "type": "string",
                                    "format": "uri",
                                    "maxLength": 2048,
                                    "description": "URL of the slide image asset.",
                                    "x-go-name": "ImageURL"
                                  },
                                  "title": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "Slide title."
                                  },
                                  "description": {
                                    "type": "string",
                                    "maxLength": 2048,
                                    "description": "Slide description text."
                                  }
                                }
                              }
                            },
                            "faqs": {
                              "type": "array",
                              "description": "FAQ entries rendered on the auth pages.",
                              "items": {
                                "type": "object",
                                "x-internal": [
                                  "cloud"
                                ],
                                "description": "A single question/answer pair for the auth-page FAQ section.",
                                "required": [
                                  "question",
                                  "answer"
                                ],
                                "properties": {
                                  "question": {
                                    "type": "string",
                                    "maxLength": 500,
                                    "description": "The question text."
                                  },
                                  "answer": {
                                    "type": "string",
                                    "maxLength": 5000,
                                    "description": "The answer text."
                                  }
                                }
                              }
                            }
                          }
                        },
                        "links": {
                          "x-go-type": "Links",
                          "type": "object",
                          "x-internal": [
                            "cloud"
                          ],
                          "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                          "properties": {
                            "termsOfService": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Terms of Service page."
                            },
                            "privacy": {
                              "type": "string",
                              "format": "uri",
                              "maxLength": 2048,
                              "description": "URL of the organization's Privacy Policy page."
                            },
                            "support": {
                              "type": "object",
                              "additionalProperties": {
                                "type": "string",
                                "maxLength": 2048
                              },
                              "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                            },
                            "social": {
                              "x-go-type": "Social",
                              "type": "object",
                              "x-internal": [
                                "cloud"
                              ],
                              "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                              "properties": {
                                "linkedin": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's LinkedIn profile.",
                                  "x-go-name": "LinkedIn"
                                },
                                "x": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's X (formerly Twitter) profile.",
                                  "x-go-name": "X"
                                },
                                "youtube": {
                                  "type": "string",
                                  "format": "uri",
                                  "maxLength": 2048,
                                  "description": "URL of the organization's YouTube channel.",
                                  "x-go-name": "YouTube"
                                }
                              }
                            }
                          }
                        },
                        "showAuthCarousel": {
                          "type": "boolean",
                          "default": true,
                          "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
                        },
                        "schedulePause": {
                          "x-go-type": "SchedulePause",
                          "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                          "type": "object",
                          "additionalProperties": false,
                          "properties": {
                            "paused": {
                              "type": "boolean",
                              "description": "Whether every schedule in the organization is paused."
                            },
                            "reason": {
                              "type": "string",
                              "maxLength": 1000,
                              "description": "Reason given for the pause. Cleared when the pause is lifted."
                            },
                            "pausedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the pause was set. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            },
                            "pausedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that set the pause. Server-managed; recorded when `paused` turns true and cleared when it is lifted."
                            }
                          }
                        },
                        "riskDefaults": {
                          "x-go-type": "RiskDefaults",
                          "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "platforms"
                          ],
                          "properties": {
                            "platforms": {
                              "x-go-type": "RiskDefaultsPlatforms",
                              "type": "object",
                              "additionalProperties": false,
                              "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                              "properties": {
                                "linkedin": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "x": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "bluesky": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "reddit": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "hn": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "slack": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                },
                                "github": {
                                  "x-go-type": "*posturev1beta3.Posture",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                                    "name": "posturev1beta3"
                                  },
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Posture Schema",
                                  "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                                  "type": "string",
                                  "enum": [
                                    "cautious",
                                    "standard",
                                    "brisk"
                                  ]
                                }
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Time the map last changed. Server-managed."
                            },
                            "updatedBy": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Identity that last changed the map. Server-managed."
                            }
                          }
                        },
                        "hostedRuns": {
                          "x-go-type": "HostedRunsPreference",
                          "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "enabled"
                          ],
                          "properties": {
                            "enabled": {
                              "type": "boolean",
                              "default": true,
                              "description": "Whether hosted runners may run the organization's schedules."
                            }
                          }
                        }
                      }
                    }
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the organization was created.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the organization was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the organization was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "deletedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "sql.NullTime",
                  "x-go-type-import": {
                    "path": "database/sql"
                  },
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "ChildOrganization": {
        "type": "object",
        "description": "Direct child organization as listed under its parent. A deliberately narrow projection of the organization record: it carries no owner, metadata, invite id, or members, because every holder of View Organizations in the parent can read this list and those fields are not part of what the parent is entitled to see. parentId, when present, is the id of the parent organization named in the request path.",
        "additionalProperties": false,
        "required": [
          "id",
          "name",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Organization ID of the child.",
            "x-go-name": "ID",
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "name": {
            "description": "Name of the child organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "description": {
            "description": "Description of the child organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "country": {
            "description": "Country of the child organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "region": {
            "description": "Region of the child organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "domain": {
            "description": "Custom domain assigned to the child organization, when configured.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "parentId": {
            "description": "ID of the parent organization. Stamped at creation and never changed; absent only on a top-level organization, which this listing never returns.",
            "x-go-name": "ParentID",
            "x-oapi-codegen-extra-tags": {
              "json": "parentId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp when the child organization was created.",
            "x-oapi-codegen-extra-tags": {
              "json": "createdAt"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the child organization was last updated.",
            "x-oapi-codegen-extra-tags": {
              "json": "updatedAt"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "ChildOrganizationsPage": {
        "type": "object",
        "description": "Page of the direct child organizations of one parent. Carries only the organizations list and the total count; it is not the OrganizationsPage wrapper, whose AvailableOrganization rows expose owner and metadata.",
        "additionalProperties": false,
        "required": [
          "organizations",
          "totalCount"
        ],
        "properties": {
          "organizations": {
            "type": "array",
            "description": "Direct child organizations in this page.",
            "items": {
              "type": "object",
              "description": "Direct child organization as listed under its parent. A deliberately narrow projection of the organization record: it carries no owner, metadata, invite id, or members, because every holder of View Organizations in the parent can read this list and those fields are not part of what the parent is entitled to see. parentId, when present, is the id of the parent organization named in the request path.",
              "additionalProperties": false,
              "required": [
                "id",
                "name",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "description": "Organization ID of the child.",
                  "x-go-name": "ID",
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "description": "Name of the child organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the child organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "country": {
                  "description": "Country of the child organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "region": {
                  "description": "Region of the child organization.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "domain": {
                  "description": "Custom domain assigned to the child organization, when configured.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "parentId": {
                  "description": "ID of the parent organization. Stamped at creation and never changed; absent only on a top-level organization, which this listing never returns.",
                  "x-go-name": "ParentID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "parentId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the child organization was created.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the child organization was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of live direct children across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            }
          }
        }
      },
      "OrganizationPayload": {
        "type": "object",
        "description": "Payload for creating or updating an organization. Contains only client-settable fields.",
        "properties": {
          "name": {
            "description": "Name of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "country": {
            "description": "Country of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "region": {
            "description": "Region of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "description": {
            "description": "Description of the organization.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "notifyOrgUpdate": {
            "type": "boolean",
            "description": "Indicates whether organization members should be notified of this update."
          },
          "preferences": {
            "description": "Organization-level user experience preferences.",
            "type": "object",
            "required": [
              "theme",
              "dashboard"
            ],
            "properties": {
              "theme": {
                "x-go-type": "Theme",
                "type": "object",
                "description": "UI theme configured for an organization.",
                "required": [
                  "id",
                  "logo"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Theme identifier.",
                    "format": "uuid",
                    "maxLength": 36
                  },
                  "logo": {
                    "x-go-type": "Logo",
                    "type": "object",
                    "description": "Themed logo assets used across light and dark, desktop and mobile presentations.",
                    "required": [
                      "desktopView",
                      "mobileView",
                      "darkDesktopView",
                      "darkMobileView"
                    ],
                    "properties": {
                      "desktopView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "mobileView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "darkDesktopView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      },
                      "darkMobileView": {
                        "x-go-type": "Location",
                        "type": "object",
                        "description": "Image asset anchored to a named location within an organization theme.",
                        "required": [
                          "svg",
                          "location"
                        ],
                        "properties": {
                          "svg": {
                            "type": "string",
                            "description": "SVG markup for the asset.",
                            "maxLength": 500
                          },
                          "location": {
                            "type": "string",
                            "description": "Named location of the asset (e.g. header, footer).",
                            "maxLength": 500
                          }
                        }
                      }
                    }
                  },
                  "vars": {
                    "type": "object",
                    "additionalProperties": true,
                    "description": "Arbitrary theme variables keyed by name."
                  }
                }
              },
              "dashboard": {
                "x-go-type": "DashboardPrefs",
                "type": "object",
                "description": "Preferences specific to dashboard behavior.",
                "additionalProperties": true
              },
              "authBranding": {
                "x-go-type": "AuthBranding",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "Optional per-organization branding overrides for the auth pages: carousel slides and FAQ entries. Stored as JSON inside organization.metadata.preferences, so no dedicated column backs it. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "carousel": {
                    "type": "array",
                    "description": "Ordered slides rendered in the auth-page feature carousel.",
                    "items": {
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "A single slide in the auth-page feature carousel.",
                      "required": [
                        "imageUrl",
                        "title",
                        "description"
                      ],
                      "properties": {
                        "imageUrl": {
                          "type": "string",
                          "format": "uri",
                          "maxLength": 2048,
                          "description": "URL of the slide image asset.",
                          "x-go-name": "ImageURL"
                        },
                        "title": {
                          "type": "string",
                          "maxLength": 500,
                          "description": "Slide title."
                        },
                        "description": {
                          "type": "string",
                          "maxLength": 2048,
                          "description": "Slide description text."
                        }
                      }
                    }
                  },
                  "faqs": {
                    "type": "array",
                    "description": "FAQ entries rendered on the auth pages.",
                    "items": {
                      "type": "object",
                      "x-internal": [
                        "cloud"
                      ],
                      "description": "A single question/answer pair for the auth-page FAQ section.",
                      "required": [
                        "question",
                        "answer"
                      ],
                      "properties": {
                        "question": {
                          "type": "string",
                          "maxLength": 500,
                          "description": "The question text."
                        },
                        "answer": {
                          "type": "string",
                          "maxLength": 5000,
                          "description": "The answer text."
                        }
                      }
                    }
                  }
                }
              },
              "links": {
                "x-go-type": "Links",
                "type": "object",
                "x-internal": [
                  "cloud"
                ],
                "description": "Per-organization overrides for the legal, support, and social links shown on the auth pages and the error page. termsOfService and privacy are the named legal links; support is an open-ended set of named support contacts/links; social carries the organization's brand profiles. Empty or omitted fields fall back to the platform defaults.",
                "properties": {
                  "termsOfService": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's Terms of Service page."
                  },
                  "privacy": {
                    "type": "string",
                    "format": "uri",
                    "maxLength": 2048,
                    "description": "URL of the organization's Privacy Policy page."
                  },
                  "support": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "string",
                      "maxLength": 2048
                    },
                    "description": "Open-ended set of named support contacts/links rendered on the auth and error pages, keyed by display name with a value that is a URL, a mailto:/tel: link, or free text. For example a \"slack\" entry pointing at https://slack.meshery.io, a \"discussion forum\" entry, or a \"support desk\" entry holding a phone number."
                  },
                  "social": {
                    "x-go-type": "Social",
                    "type": "object",
                    "x-internal": [
                      "cloud"
                    ],
                    "description": "The organization's social brand profiles. Deliberately a sibling of support rather than an entry in it: support renders as support contacts on the auth and error pages, where a brand profile does not belong. Each platform is a named, individually validated URL so consumers can render the matching platform icon. Empty or omitted fields fall back to the platform defaults.",
                    "properties": {
                      "linkedin": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's LinkedIn profile.",
                        "x-go-name": "LinkedIn"
                      },
                      "x": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's X (formerly Twitter) profile.",
                        "x-go-name": "X"
                      },
                      "youtube": {
                        "type": "string",
                        "format": "uri",
                        "maxLength": 2048,
                        "description": "URL of the organization's YouTube channel.",
                        "x-go-name": "YouTube"
                      }
                    }
                  }
                }
              },
              "showAuthCarousel": {
                "type": "boolean",
                "default": true,
                "description": "Whether the feature carousel renders on the organization's auth pages. Unset is treated as true (shown); set false to hide it."
              },
              "schedulePause": {
                "x-go-type": "SchedulePausePayload",
                "description": "Organization-wide schedule pause. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. updateOrgSchedulePause sets it under the Pause schedules key instead. Omitting schedulePause from a preferences write keeps the current pause unchanged; it does not lift the pause.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "paused"
                ],
                "properties": {
                  "paused": {
                    "type": "boolean",
                    "description": "Whether every schedule in the organization is paused."
                  },
                  "reason": {
                    "type": "string",
                    "maxLength": 1000,
                    "description": "Reason given for the pause. Cleared when the pause is lifted."
                  }
                }
              },
              "riskDefaults": {
                "x-go-type": "RiskDefaultsPayload",
                "description": "The organization's Risk Profile preset per platform. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting riskDefaults from a preferences write keeps the current value unchanged; it does not clear any platform's preset.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "platforms"
                ],
                "properties": {
                  "platforms": {
                    "x-go-type": "RiskDefaultsPlatforms",
                    "type": "object",
                    "additionalProperties": false,
                    "description": "One preset per platform; a platform with no entry has no shared choice. Each key is a Platform value (v1beta3/platform).",
                    "properties": {
                      "linkedin": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "x": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "bluesky": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "reddit": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "hn": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "slack": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      },
                      "github": {
                        "x-go-type": "*posturev1beta3.Posture",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/posture",
                          "name": "posturev1beta3"
                        },
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Posture Schema",
                        "description": "The Posture preset value. Wherever the value is carried, the workload\nruns that preset end to end - pace, share of each built-in cap, quiet\nhours and the pause after a sign-in challenge - instead of the preset\nthe surrounding resolution (profile x platform, configuration,\nenvironment, account preference, defaults) would otherwise produce;\nomitting the value inherits that resolution unchanged. The value is a\npreset name, never `custom`: custom is a reported state of a profile\nwhose dials sit outside its preset, not a choice anything can make.\nReferenced by the optional `posture` property on the schedule\nconstruct's `Schedule` and `SchedulePayload` components\n(`v1beta3/schedule`). A new carrier references this component rather\nthan restating the enum.\n",
                        "type": "string",
                        "enum": [
                          "cautious",
                          "standard",
                          "brisk"
                        ]
                      }
                    }
                  }
                }
              },
              "hostedRuns": {
                "x-go-type": "HostedRunsPreference",
                "description": "Whether hosted runners may run the organization's schedules; false turns hosted runs off and every schedule runs on a client computer. Changing it through updateOrg or patchOrgPreferences requires organization admin; a write from anyone else that changes it is refused with 403. Omitting hostedRuns from a preferences write keeps the current value; unset reads as enabled.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "enabled"
                ],
                "properties": {
                  "enabled": {
                    "type": "boolean",
                    "default": true,
                    "description": "Whether hosted runners may run the organization's schedules."
                  }
                }
              }
            }
          }
        }
      },
      "AvailableTeam": {
        "type": "object",
        "description": "Team listing record used in team listings associated with an organization.",
        "properties": {
          "id": {
            "description": "Team ID.",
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
            "description": "Name of the team.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "description": {
            "description": "Description of the team.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "owner": {
            "description": "Display name of the team owner.",
            "type": "string",
            "x-go-type-skip-optional-pointer": true
          },
          "metadata": {
            "description": "Free-form team metadata.",
            "type": "object",
            "additionalProperties": {
              "type": "string"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "createdAt": {
            "description": "Timestamp when the team was created.",
            "x-oapi-codegen-extra-tags": {
              "json": "createdAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the team was last updated.",
            "x-oapi-codegen-extra-tags": {
              "json": "updatedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the team was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "json": "deletedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type": "sql.NullTime",
            "x-go-type-import": {
              "path": "database/sql"
            },
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "TeamsPage": {
        "type": "object",
        "description": "Paginated list of teams.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "teams": {
            "type": "array",
            "description": "Teams in this page.",
            "items": {
              "type": "object",
              "description": "Team listing record used in team listings associated with an organization.",
              "properties": {
                "id": {
                  "description": "Team ID.",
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
                  "description": "Name of the team.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "description": {
                  "description": "Description of the team.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "owner": {
                  "description": "Display name of the team owner.",
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "metadata": {
                  "description": "Free-form team metadata.",
                  "type": "object",
                  "additionalProperties": {
                    "type": "string"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "createdAt": {
                  "description": "Timestamp when the team was created.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the team was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the team was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "json": "deletedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type": "sql.NullTime",
                  "x-go-type-import": {
                    "path": "database/sql"
                  },
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "TeamsOrganizationsMapping": {
        "type": "object",
        "description": "Junction record linking a team to an organization.",
        "properties": {
          "id": {
            "description": "Mapping record ID.",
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
          "orgId": {
            "description": "Organization ID for this mapping.",
            "x-go-name": "OrgID",
            "x-oapi-codegen-extra-tags": {
              "db": "org_id",
              "json": "orgId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "teamId": {
            "description": "Team ID for this mapping.",
            "x-go-name": "TeamID",
            "x-oapi-codegen-extra-tags": {
              "db": "team_id",
              "json": "teamId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp when the mapping was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the mapping was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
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
          }
        }
      },
      "TeamsOrganizationsMappingPage": {
        "type": "object",
        "description": "Paginated list of team-organization mappings.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "teamsOrganizationsMapping": {
            "type": "array",
            "description": "Team-organization mapping entries.",
            "items": {
              "type": "object",
              "description": "Junction record linking a team to an organization.",
              "properties": {
                "id": {
                  "description": "Mapping record ID.",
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
                "orgId": {
                  "description": "Organization ID for this mapping.",
                  "x-go-name": "OrgID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_id",
                    "json": "orgId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "teamId": {
                  "description": "Team ID for this mapping.",
                  "x-go-name": "TeamID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "team_id",
                    "json": "teamId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the mapping was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the mapping was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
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
                }
              }
            }
          }
        }
      },
      "UsersOrganizationsMapping": {
        "type": "object",
        "description": "Junction record linking a user to an organization, optionally carrying the role the user holds in that organization. Backed by the users_organizations_mappings table, whose user foreign-key column is named owner.",
        "properties": {
          "id": {
            "description": "Mapping record ID.",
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
          "userId": {
            "description": "User ID for this mapping. Stored in the owner column.",
            "x-go-name": "UserID",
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
          "organizationId": {
            "description": "Organization ID for this mapping.",
            "x-go-name": "OrganizationID",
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
          "roleId": {
            "description": "Role the user holds within the organization; omitted when no explicit role is assigned.",
            "x-go-name": "RoleID",
            "x-oapi-codegen-extra-tags": {
              "db": "role_id",
              "json": "roleId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp when the mapping was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the mapping was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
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
          }
        }
      },
      "UsersOrganizationsMappingPage": {
        "type": "object",
        "description": "Paginated list of user-organization mappings.",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "data": {
            "type": "array",
            "description": "User-organization mapping entries.",
            "items": {
              "type": "object",
              "description": "Junction record linking a user to an organization, optionally carrying the role the user holds in that organization. Backed by the users_organizations_mappings table, whose user foreign-key column is named owner.",
              "properties": {
                "id": {
                  "description": "Mapping record ID.",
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
                "userId": {
                  "description": "User ID for this mapping. Stored in the owner column.",
                  "x-go-name": "UserID",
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
                "organizationId": {
                  "description": "Organization ID for this mapping.",
                  "x-go-name": "OrganizationID",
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
                "roleId": {
                  "description": "Role the user holds within the organization; omitted when no explicit role is assigned.",
                  "x-go-name": "RoleID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "role_id",
                    "json": "roleId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the mapping was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the mapping was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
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
                }
              }
            }
          }
        }
      }
    }
  }
};

export default OrganizationSchema;
