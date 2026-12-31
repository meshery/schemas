/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const BlowhornDesktopSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "BlowhornDesktop",
    "description": "OpenAPI schema for the Blowhorn desktop's aggregate reads: the shell\n(getBlowhornDesktopShell), the posts and routines activity\n(listBlowhornDesktopActivity) and the revision token\n(getBlowhornDesktopRevision). Each read answers, in one call, what the\ndesktop otherwise assembles from several existing routes, and embeds the\nexisting constructs those routes answer (Preferences, ScheduleStop,\nProfile, SearchableUser, ContentItem, Schedule, Claim), so an embedded\nobject carries the same field values its own route serves. The existing\nroutes are unchanged; these reads are additive. Nothing is stored: every\ncall assembles its answer from the organization's rows, so the construct\nis a read-through construct with no `id`, `createdAt`, `updatedAt` or\n`deletedAt` of its own.\nOrganization scope: every operation acts only in the organization the\nsession resolved to (X-Current-Orgid, then the user's selected\norganization), and only when the caller is a live member of it, checked\nin the same SQL that reads the organization's rows. An X-Current-Orgid\nnaming an organization the caller is not a live member of, or one that\ndoes not exist, answers the same 404. A guest (anonymous) session\nanswers 403.\nAuthorization: each part follows the permission key of the existing\nroute that serves it, checked in the session organization on every\nrequest; no authorization decision is cached between requests or within\none. A part of the shell, or an embedded part of an activity row, that\nthe caller may not read is left out and named in `withheld`; the posts\nand routines views themselves answer 403 without their route's key, as\nlistContentItems and listSchedules do. No answer carries a secret, a\ntoken, a credential or key material.\nRevision: the revision token changes whenever data the shell or the\nactivity read serves changes. Clients compare tokens for equality only.\nLayer5 Cloud rate-limits these reads per user (429 with Retry-After).\nSee docs/blowhorn-desktop-contract.md.\n",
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
      "name": "blowhornDesktop",
      "description": "Aggregate reads for the Blowhorn desktop shell and activity pages."
    }
  ],
  "paths": {
    "/api/blowhorn/desktop/shell": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "blowhornDesktop"
        ],
        "summary": "Get the Blowhorn desktop shell",
        "operationId": "getBlowhornDesktopShell",
        "description": "Answers everything the desktop shell shows for the session\norganization in one read: the organization's preferences (with its\nschedule pause), its schedule stop, the profiles the caller can see\nwith their accounts and connection status, the organization's\nmembers, the counts and the revision token.\nOrganization scope: the session organization (X-Current-Orgid, then\nthe user's selected organization). The caller must be a live member\nof it, checked in SQL; any other organization answers the same 404\nwhether it exists or not.\nAuthorization, part by part, each from the route that serves it\ntoday and checked on this request with no authorization cache:\n- `preferences`: live membership, as getOrgPreferences serves the\n  schedule pause to a live member.\n- `scheduleStop`: View Schedules (Workflow Management / Schedules),\n  as getOrgScheduleStop.\n- `profiles`: getProfiles' visibility (owned profiles, the profile\n  representing the caller, profiles of the caller's workspaces with\n  View Profiles, every profile for an organization admin with View\n  Profiles). A profile's `accounts` follow\n  getProfileConnectionMappings: with View Profiles, every visible\n  profile's accounts; without it, only owned profiles' accounts. A\n  profile whose accounts the caller may not list has\n  `accountsVisible` false and an empty `accounts`.\n- `members`: live membership, as getUsersForOrg.\n- `counts.profiles` and `counts.members`: as their lists.\n  `counts.posts`: View Content Items (Catalog Management / Content\n  Items) and the organization's Blowhorn browser automation plan\n  feature, as listContentItems. `counts.routines`: View Schedules,\n  as listSchedules.\nA part the caller may not read is left out and named in `withheld`;\na missing key never refuses the whole read. Every part is read in\none database snapshot, so `revision` describes exactly the data\nanswered. A part that fails to read fails the call with 500.\nAn `X-Current-Orgid` that is not a UUID answers 400.\n",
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
            "description": "The desktop shell of the session organization",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Blowhorn Desktop Shell Schema",
                  "description": "Everything the Blowhorn desktop shell shows for the session organization,\nin one read (getBlowhornDesktopShell): the organization's preferences\n(with its schedule pause), its schedule stop, the profiles the caller can\nsee with the accounts each acts through and their connection status, the\norganization's members, the counts the desktop shows and the revision\ntoken of the organization's desktop data. Nothing is stored: every call\nassembles the answer from the rows the existing routes serve, so this\nconstruct declares no `id`, `createdAt`, `updatedAt` or `deletedAt`.\nEach embedded object is the existing construct its own route answers, with\nthe same field values: `preferences` is getOrgPreferences'\n`preferences`, `scheduleStop` is getOrgScheduleStop's answer, each\n`profiles[].profile` is a getProfiles item and each member is the\nSearchableUser projection of a getUsersForOrg item. An account is a\nsecret-free projection of the Connection the connection routes answer\n(BlowhornDesktopAccount). No part carries a secret, a token, a credential\nor key material. A part the caller may not read is named in `withheld`\nand left out; a part that failed to read fails the whole call (500), so a\nserved answer never drops a part silently. See\ndocs/blowhorn-desktop-contract.md.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "organizationId",
                    "revision",
                    "preferences",
                    "profiles",
                    "members",
                    "counts",
                    "withheld"
                  ],
                  "properties": {
                    "organizationId": {
                      "description": "The organization the answer describes, the session organization the call resolved to.",
                      "x-go-name": "OrganizationID",
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "revision": {
                      "description": "The revision token of the organization's desktop data, read in the same database snapshot as every other part, so it describes exactly the data answered. getBlowhornDesktopRevision answers the same token while that data is unchanged.",
                      "x-order": 2,
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 128,
                      "pattern": "^[A-Za-z0-9._~-]+$"
                    },
                    "preferences": {
                      "x-go-type": "organizationv1beta2.Preferences",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta2/organization",
                        "name": "organizationv1beta2"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "description": "The organization's preferences, byte for byte the `preferences` member getOrgPreferences answers a live member of the organization: the branding members, `riskDefaults` and the organization-wide `schedulePause`. Like that route it never carries the schedule stop, which is `scheduleStop` here.",
                      "x-order": 3,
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
                    "scheduleStop": {
                      "x-go-type": "*schedule_stopv1beta3.ScheduleStop",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/schedule_stop",
                        "name": "schedule_stopv1beta3"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "json": "scheduleStop,omitempty"
                      },
                      "description": "The organization-wide schedule stop, as getOrgScheduleStop answers it (unset reads as `stopped` false). Present when the caller holds View Schedules (Workflow Management / Schedules) in the organization, the key getOrgScheduleStop requires; otherwise left out and `stop` is in `withheld`.",
                      "x-order": 4,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Schedule Stop Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "stopped"
                      ],
                      "properties": {
                        "stopped": {
                          "type": "boolean",
                          "description": "Whether every acting process in the organization is stopped.",
                          "x-order": 1
                        },
                        "reason": {
                          "type": "string",
                          "maxLength": 1000,
                          "description": "Reason given for the stop. Cleared when the stop is lifted.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "stop_reason"
                          },
                          "x-order": 2
                        },
                        "raisedPause": {
                          "type": "boolean",
                          "description": "Whether this stop raised the organization-wide schedule pause. Recorded by the server when the stop is set; cleared when the stop is lifted.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "stop_raised_pause"
                          },
                          "x-order": 3
                        },
                        "stoppedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the stop was set. Server-managed; recorded when `stopped` turns true and cleared when it is lifted.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "stopped_at"
                          },
                          "x-order": 4
                        },
                        "stoppedBy": {
                          "type": "string",
                          "maxLength": 255,
                          "description": "Identity that set the stop. Server-managed; recorded when `stopped` turns true and cleared when it is lifted.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "stopped_by"
                          },
                          "x-order": 5
                        }
                      }
                    },
                    "profiles": {
                      "type": "array",
                      "description": "The live profiles the caller can see in the organization under getProfiles' rules, each with the accounts it acts through, newest `updatedAt` first, then by `id`. At most 1000; when `counts.profiles` is larger, the list holds the first 1000 in that order and a client reads the rest from getProfiles.",
                      "maxItems": 1000,
                      "items": {
                        "type": "object",
                        "description": "A profile the caller can see, with the accounts it acts through.",
                        "additionalProperties": false,
                        "required": [
                          "profile",
                          "accountsVisible",
                          "accounts"
                        ],
                        "properties": {
                          "profile": {
                            "description": "The profile, as getProfiles answers it.",
                            "x-go-type": "profilev1beta3.Profile",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/profile",
                              "name": "profilev1beta3"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-order": 1,
                            "$id": "https://schemas.meshery.io/profile.yaml",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Profile",
                            "additionalProperties": false,
                            "type": "object",
                            "example": {
                              "id": "00000000-0000-0000-0000-000000000000",
                              "schemaVersion": "profiles.meshery.io/v1beta3",
                              "name": "jane",
                              "description": "Profile for Jane's accounts and settings.",
                              "organizationId": "00000000-0000-0000-0000-000000000000",
                              "owner": "00000000-0000-0000-0000-000000000000",
                              "userId": "00000000-0000-0000-0000-000000000000",
                              "metadata": {},
                              "createdAt": "0001-01-01T00:00:00Z",
                              "updatedAt": "0001-01-01T00:00:00Z",
                              "deletedAt": null
                            },
                            "required": [
                              "id",
                              "schemaVersion",
                              "name",
                              "organizationId",
                              "owner",
                              "createdAt",
                              "updatedAt"
                            ],
                            "properties": {
                              "id": {
                                "description": "Server-generated profile ID.",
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
                                "description": "Specifies the version of the schema to which the profile conforms.",
                                "x-order": 2,
                                "x-oapi-codegen-extra-tags": {
                                  "json": "schemaVersion",
                                  "db": "-",
                                  "gorm": "-"
                                },
                                "default": "profiles.meshery.io/v1beta3",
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
                                "type": "string",
                                "description": "Name of the profile, typically its short handle. Not unique; like environment names, two profiles may share one.",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-order": 3,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "json": "name"
                                }
                              },
                              "description": {
                                "type": "string",
                                "description": "Description of the profile.",
                                "maxLength": 1000,
                                "x-order": 5,
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "description",
                                  "json": "description,omitempty"
                                }
                              },
                              "organizationId": {
                                "description": "Owning organization ID. Fixed at creation.",
                                "x-order": 6,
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
                              "owner": {
                                "description": "ID of the user who owns the profile. Defaults to the creating user. The owner, or a holder of the Edit Profile key in a workspace the profile is assigned to, may transfer it. When the owner's account is deleted, ownership passes on by the same succession rule that applies to designs.",
                                "x-order": 7,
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
                              "userId": {
                                "description": "ID of the user this profile represents, when it represents a user. Absent for a profile that represents no user account, such as a brand. Not unique: a user may be represented by more than one profile.",
                                "x-order": 8,
                                "x-go-name": "UserID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "user_id",
                                  "json": "userId,omitempty"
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
                                "description": "Free-form settings of the profile, stored as a JSON blob.",
                                "x-order": 9,
                                "x-go-type": "core.Map",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "metadata",
                                  "json": "metadata"
                                }
                              },
                              "createdAt": {
                                "description": "Timestamp when the profile was created.",
                                "x-order": 10,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at",
                                  "json": "createdAt"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp when the profile was last updated.",
                                "x-order": 11,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at",
                                  "json": "updatedAt"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deletedAt": {
                                "description": "Timestamp when the profile was soft-deleted. Null while the profile remains active.",
                                "nullable": true,
                                "x-order": 12,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "name": "core",
                                  "path": "github.com/meshery/schemas/models/core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "deleted_at",
                                  "json": "deletedAt,omitempty"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              }
                            }
                          },
                          "accountsVisible": {
                            "type": "boolean",
                            "description": "Whether the caller may list this profile's accounts under getProfileConnectionMappings' rules (with View Profiles, every visible profile; without it, only owned profiles; a profile that only represents the caller, never). When false, `accounts` is empty because it was withheld, not because none are linked.",
                            "x-order": 2
                          },
                          "accounts": {
                            "type": "array",
                            "description": "The live connections linked to the profile by live profile-to-connection links, ordered by connection `id`. Empty when none are linked or when `accountsVisible` is false. At most 200; a profile with more lists the first 200 in that order, and a client reads the rest from getProfileConnections.",
                            "maxItems": 200,
                            "items": {
                              "type": "object",
                              "description": "An account a profile acts through: a secret-free projection of the Connection the connection routes (getConnections, getProfileConnections) answer. Every field carries the value the Connection's field of the same name carries there, `status` included (for a desktop connection, its heartbeat liveness as those routes present it). It carries no secret: `credentialId` names the credential that holds the account's secret, which stays readable only through getCredentialById under its own rules, and `metadata` keeps only the keys DestinationConnectionMetadata declares (`url`, `userId` and `expiresAt`); every other metadata key a connection can hold (install details, provider tokens) is left out. The connection's `description`, `credentialSchema`, `connectionSchema`, `styles`, `transitionMap`, `modelReference` and `environments` are not part of it.",
                              "additionalProperties": false,
                              "required": [
                                "id",
                                "name",
                                "kind",
                                "type",
                                "subType",
                                "status",
                                "organizationId"
                              ],
                              "properties": {
                                "id": {
                                  "description": "Connection ID.",
                                  "x-go-name": "ID",
                                  "x-order": 1,
                                  "type": "string",
                                  "format": "uuid",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "name": {
                                  "type": "string",
                                  "description": "Connection name, typically the account's handle.",
                                  "minLength": 1,
                                  "maxLength": 255,
                                  "x-order": 2
                                },
                                "kind": {
                                  "type": "string",
                                  "description": "Connection kind, the platform for an account (for example `linkedin` or `x`).",
                                  "maxLength": 255,
                                  "x-order": 3
                                },
                                "type": {
                                  "type": "string",
                                  "description": "Connection type, for example `platform`.",
                                  "maxLength": 255,
                                  "x-order": 4
                                },
                                "subType": {
                                  "type": "string",
                                  "description": "Connection subtype.",
                                  "maxLength": 255,
                                  "x-order": 5
                                },
                                "status": {
                                  "type": "string",
                                  "description": "Connection status as the connection routes present it, for example `connected` or `disconnected`.",
                                  "maxLength": 255,
                                  "x-order": 6
                                },
                                "url": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "The connection's `url`, when it has one.",
                                  "maxLength": 2048,
                                  "x-order": 7
                                },
                                "credentialId": {
                                  "description": "ID of the credential that holds the account's secret, when one is associated. A reference only; the secret is read through getCredentialById under that route's own rules and never appears in this answer.",
                                  "x-go-name": "CredentialID",
                                  "x-order": 8,
                                  "type": "string",
                                  "format": "uuid",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "metadata": {
                                  "x-order": 9,
                                  "type": "object",
                                  "description": "The keys of the connection's `metadata` that DestinationConnectionMetadata declares, with the values the connection holds; a key the connection does not hold is left out. No other metadata key is carried.",
                                  "additionalProperties": false,
                                  "properties": {
                                    "url": {
                                      "type": "string",
                                      "description": "The account's absolute https URL on its platform.",
                                      "maxLength": 2048,
                                      "x-order": 1
                                    },
                                    "userId": {
                                      "type": "string",
                                      "description": "The platform's durable identifier of the account, when known.",
                                      "x-id-format": "external",
                                      "minLength": 1,
                                      "maxLength": 512,
                                      "x-order": 2
                                    },
                                    "expiresAt": {
                                      "description": "When the account's sign-in ends, as the client last read it; a time in the past means signed out.",
                                      "x-go-type": "connectionv1beta3.SignInExpiresAt",
                                      "x-go-type-import": {
                                        "path": "github.com/meshery/schemas/models/v1beta3/connection",
                                        "name": "connectionv1beta3"
                                      },
                                      "x-order": 3,
                                      "type": "string",
                                      "format": "date-time"
                                    }
                                  }
                                },
                                "owner": {
                                  "description": "ID of the user who registered the connection.",
                                  "x-order": 10,
                                  "type": "string",
                                  "format": "uuid",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "organizationId": {
                                  "description": "The organization the connection belongs to.",
                                  "x-go-name": "OrganizationID",
                                  "x-order": 11,
                                  "type": "string",
                                  "format": "uuid",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "createdAt": {
                                  "description": "When the connection was created.",
                                  "x-order": 12,
                                  "type": "string",
                                  "format": "date-time",
                                  "x-go-type-skip-optional-pointer": true
                                },
                                "updatedAt": {
                                  "description": "When the connection was last updated.",
                                  "x-order": 13,
                                  "type": "string",
                                  "format": "date-time",
                                  "x-go-type-skip-optional-pointer": true
                                }
                              }
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-order": 3
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 5
                    },
                    "members": {
                      "type": "array",
                      "description": "The live members of the organization, as getUsersForOrg lists them to a live member, each in the SearchableUser projection (id, name, username, email, avatar), most recent `lastLoginTime` first, then by `id`. A member's roles, preferences and login metadata are not part of it. At most 1000; when `counts.members` is larger, the list holds the first 1000 in that order and a client reads the rest from getUsersForOrg.",
                      "maxItems": 1000,
                      "items": {
                        "x-go-type": "userv1beta3.SearchableUser",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/user",
                          "name": "userv1beta3"
                        },
                        "type": "object",
                        "additionalProperties": false,
                        "description": "Minimal collaboration projection of User served by the authenticated user-search endpoints (people-picker flows such as sharing a design). Carries just enough to identify and display a person - name, username, email, avatar - and deliberately excludes roles, organization and team membership, preferences, and login metadata.",
                        "required": [
                          "id"
                        ],
                        "properties": {
                          "id": {
                            "description": "Unique identifier for the user",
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
                          "userId": {
                            "deprecated": true,
                            "description": "Deprecated duplicate of id kept for consumers that predate the retirement of the legacy user_id column; always equals id.",
                            "x-go-name": "UserID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_id",
                              "json": "userId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "username": {
                            "type": "string",
                            "maxLength": 200,
                            "description": "Public username of the user",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "username",
                              "json": "username,omitempty"
                            }
                          },
                          "firstName": {
                            "type": "string",
                            "maxLength": 200,
                            "description": "User's first name",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "first_name",
                              "json": "firstName,omitempty"
                            }
                          },
                          "lastName": {
                            "type": "string",
                            "maxLength": 300,
                            "description": "User's last name",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_name",
                              "json": "lastName,omitempty"
                            }
                          },
                          "email": {
                            "type": "string",
                            "format": "email",
                            "maxLength": 300,
                            "description": "User's email address",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "email",
                              "json": "email,omitempty"
                            }
                          },
                          "avatarUrl": {
                            "type": "string",
                            "format": "uri",
                            "maxLength": 500,
                            "description": "URL to user's avatar image",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "avatar_url",
                              "json": "avatarUrl,omitempty"
                            }
                          },
                          "deletedAt": {
                            "description": "Timestamp when the user record was soft-deleted (null if not deleted)",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "meshcore.NullTime",
                            "x-go-type-import": {
                              "name": "meshcore",
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 6
                    },
                    "counts": {
                      "description": "The counts the desktop shows; a count the caller may not read is left out and named in `withheld`.",
                      "x-order": 7,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "profiles",
                        "members"
                      ],
                      "properties": {
                        "profiles": {
                          "type": "integer",
                          "description": "Live profiles the caller can see (getProfiles' `totalCount`).",
                          "minimum": 0,
                          "x-order": 1
                        },
                        "members": {
                          "type": "integer",
                          "description": "Live members of the organization (getUsersForOrg's `totalCount`).",
                          "minimum": 0,
                          "x-order": 2
                        },
                        "posts": {
                          "type": "integer",
                          "description": "Live content items of the organization (listContentItems' `totalCount`). Withheld as `posts`.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "routines": {
                          "type": "integer",
                          "description": "Live schedules of the organization (listSchedules' `totalCount`). Withheld as `routines`.",
                          "minimum": 0,
                          "x-order": 4
                        }
                      }
                    },
                    "withheld": {
                      "type": "array",
                      "description": "The parts left out because the caller may not read them from the route that serves them today, by name. Empty when nothing was left out. A part named here is absent, never null and never an empty stand-in.",
                      "maxItems": 3,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "description": "A part of the shell that can be withheld: `stop` (the `scheduleStop` member, without View Schedules), `posts` (`counts.posts`, without View Content Items or the organization's Blowhorn browser automation plan feature) and `routines` (`counts.routines`, without View Schedules).",
                        "enum": [
                          "stop",
                          "posts",
                          "routines"
                        ],
                        "x-enum-varnames": [
                          "BlowhornDesktopShellPartStop",
                          "BlowhornDesktopShellPartPosts",
                          "BlowhornDesktopShellPartRoutines"
                        ]
                      },
                      "x-go-type-skip-optional-pointer": true,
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
    },
    "/api/blowhorn/desktop/activity": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "blowhornDesktop"
        ],
        "summary": "List the Blowhorn desktop posts or routines activity",
        "operationId": "listBlowhornDesktopActivity",
        "description": "Answers one cursor page of the activity rows of the session\norganization for the posts view or the routines view, each row with\nits schedule and its live claim embedded, so the desktop does not\njoin content items, schedules and claims itself.\n- `view` `posts`: one row per live content item, ordered by\n  `rowNumber`, then `id`, both ascending. `contentItem` is the item\n  as listContentItems answers it. `schedule` is the live schedule\n  whose `targetType` is `content_item` and `targetId` is the item\n  (the most recently updated one when several are), as\n  listSchedules answers it, with its live claim in `schedule.claim`;\n  left out when no live schedule targets the item. `claim` is the\n  item's own live claim (`resourceType` `content_item`), left out\n  when none is held.\n- `view` `routines`: one row per live schedule, ordered by\n  `updatedAt`, then `id`, both descending. `schedule` is the\n  schedule as listSchedules answers it, with its live claim in\n  `schedule.claim` (left out when unclaimed); a routine row has no\n  `contentItem` and no `claim` of its own.\nA live claim is one whose `status` is `active` and whose `expiresAt`\nhas not passed when the page is read.\nOrganization scope: the session organization (X-Current-Orgid, then\nthe user's selected organization). The caller must be a live member\nof it, checked in SQL; any other organization answers the same 404\nwhether it exists or not.\nAuthorization, checked on this request with no authorization cache:\nthe posts view requires View Content Items (Catalog Management /\nContent Items) and the organization's Blowhorn browser automation\nplan feature, as listContentItems; the routines view requires View\nSchedules (Workflow Management / Schedules), as listSchedules. A\ncaller without them receives 403 before any row is read. In the\nposts view, the embedded `schedule` requires View Schedules and the\nitem's `claim` requires View Claims (Workflow Management / Claims),\nas listSchedules and listClaims; a caller without one gets every\nrow without that part, and the page names it in `withheld`.\nPaging is by cursor (docs/http-api-design.md, cursor paging):\n`limit` is 1 to 500, 100 when omitted; send `nextCursor` back as\n`cursor` with the same `view` until it is null. The cursor is\nopaque and bound to its view. A row that changes while a client\npages can move in the routines order; the page's `revision` then\ndiffers from the one the client started with, and the client\nrestarts from the first page.\nA missing or unknown `view`, a `limit` out of range, a cursor the\nserver did not issue or issued for the other view, and an\n`X-Current-Orgid` that is not a UUID answer 400.\n",
        "parameters": [
          {
            "name": "view",
            "in": "query",
            "required": true,
            "description": "Which activity to list: `posts` (content items) or `routines` (schedules). Required; any other value answers 400.",
            "schema": {
              "type": "string",
              "description": "The activity view, `posts` (content items) or `routines` (schedules).",
              "enum": [
                "posts",
                "routines"
              ],
              "x-enum-varnames": [
                "BlowhornDesktopViewPosts",
                "BlowhornDesktopViewRoutines"
              ]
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
            "description": "A page of activity rows",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of activity rows.",
                  "additionalProperties": false,
                  "required": [
                    "organizationId",
                    "view",
                    "revision",
                    "rows",
                    "withheld",
                    "nextCursor"
                  ],
                  "properties": {
                    "organizationId": {
                      "description": "The organization the page describes, the session organization the call resolved to.",
                      "x-go-name": "OrganizationID",
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "view": {
                      "type": "string",
                      "description": "The activity view, `posts` (content items) or `routines` (schedules).",
                      "enum": [
                        "posts",
                        "routines"
                      ],
                      "x-enum-varnames": [
                        "BlowhornDesktopViewPosts",
                        "BlowhornDesktopViewRoutines"
                      ],
                      "x-order": 2
                    },
                    "revision": {
                      "x-order": 3,
                      "type": "string",
                      "description": "Opaque revision token of the session organization's desktop data. It changes whenever data the shell or the activity read serves changes. Clients compare tokens for equality only and never parse or order them; two different tokens say only that something changed.",
                      "minLength": 1,
                      "maxLength": 128,
                      "pattern": "^[A-Za-z0-9._~-]+$"
                    },
                    "rows": {
                      "type": "array",
                      "description": "The rows of this page, in the view's order.",
                      "maxItems": 500,
                      "items": {
                        "type": "object",
                        "description": "One activity row. In the posts view: `contentItem`, its `schedule` when a live schedule targets it, and its own live `claim` when one is held. In the routines view: `schedule` only, its live claim in `schedule.claim`.",
                        "additionalProperties": false,
                        "properties": {
                          "contentItem": {
                            "description": "The content item, as listContentItems answers it. Posts view only, always present there.",
                            "x-go-type": "*content_itemv1beta3.ContentItem",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/content_item",
                              "name": "content_itemv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "contentItem,omitempty"
                            },
                            "x-order": 1,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Content Item Schema",
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "organizationId",
                              "profile",
                              "rowNumber",
                              "fingerprint",
                              "createdAt",
                              "updatedAt"
                            ],
                            "properties": {
                              "id": {
                                "description": "Server-generated content item ID.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id"
                                },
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
                              "profile": {
                                "type": "string",
                                "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "profile"
                                },
                                "x-order": 3
                              },
                              "rowNumber": {
                                "type": "integer",
                                "description": "Row number of the content item, unique across the live content items of the organization.",
                                "minimum": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "row_number"
                                },
                                "x-order": 4
                              },
                              "fingerprint": {
                                "type": "string",
                                "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "fingerprint"
                                },
                                "x-order": 5
                              },
                              "data": {
                                "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                                "x-go-type": "core.Map",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "data"
                                },
                                "x-order": 6,
                                "type": "object",
                                "additionalProperties": true,
                                "properties": {
                                  "platform": {
                                    "type": "string",
                                    "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                                    "enum": [
                                      "linkedin",
                                      "x",
                                      "twitter",
                                      "reddit",
                                      "hn",
                                      "slack",
                                      "bluesky",
                                      "github",
                                      "youtube",
                                      "layer5",
                                      "meshery"
                                    ],
                                    "x-enum-varnames": [
                                      "ContentItemPlatformLinkedin",
                                      "ContentItemPlatformX",
                                      "ContentItemPlatformTwitter",
                                      "ContentItemPlatformReddit",
                                      "ContentItemPlatformHn",
                                      "ContentItemPlatformSlack",
                                      "ContentItemPlatformBluesky",
                                      "ContentItemPlatformGithub",
                                      "ContentItemPlatformYoutube",
                                      "ContentItemPlatformLayer5",
                                      "ContentItemPlatformMeshery"
                                    ]
                                  },
                                  "approved": {
                                    "type": "boolean",
                                    "nullable": true,
                                    "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                                  },
                                  "promote_on": {
                                    "type": "string",
                                    "format": "date-time",
                                    "nullable": true,
                                    "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                                  },
                                  "message_text": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 40000,
                                    "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                                  },
                                  "title": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 300,
                                    "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                                  },
                                  "destination": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                                  },
                                  "encoded_post": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 40000,
                                    "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                                  },
                                  "image_url": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "pattern": "^(https?://\\S+)?$",
                                    "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                                  },
                                  "video_url": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "pattern": "^(https?://\\S+)?$",
                                    "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                                  },
                                  "gdrive_link": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "pattern": "^(https?://\\S+)?$",
                                    "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                                  },
                                  "amplify": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                                  },
                                  "comment_on": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 2048,
                                    "pattern": "^(https?://\\S+)?$",
                                    "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                                  },
                                  "date_promoted": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 65535,
                                    "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                                  },
                                  "promotion_link": {
                                    "type": "string",
                                    "nullable": true,
                                    "maxLength": 65535,
                                    "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                                  },
                                  "extra": {
                                    "type": "object",
                                    "additionalProperties": true,
                                    "nullable": true,
                                    "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                                    "properties": {
                                      "Visibility": {
                                        "type": "string",
                                        "nullable": true,
                                        "description": "YouTube only. Who can see the upload.",
                                        "enum": [
                                          "private",
                                          "unlisted",
                                          "public"
                                        ],
                                        "x-enum-varnames": [
                                          "ContentItemVisibilityPrivate",
                                          "ContentItemVisibilityUnlisted",
                                          "ContentItemVisibilityPublic"
                                        ]
                                      },
                                      "Short": {
                                        "type": "string",
                                        "nullable": true,
                                        "description": "YouTube only. Whether the upload is a Short.",
                                        "enum": [
                                          "yes",
                                          "no"
                                        ],
                                        "x-enum-varnames": [
                                          "ContentItemShortYes",
                                          "ContentItemShortNo"
                                        ]
                                      },
                                      "Community": {
                                        "type": "string",
                                        "nullable": true,
                                        "description": "YouTube only. Whether the upload is shared to the channel's community.",
                                        "enum": [
                                          "yes",
                                          "no"
                                        ],
                                        "x-enum-varnames": [
                                          "ContentItemCommunityYes",
                                          "ContentItemCommunityNo"
                                        ]
                                      },
                                      "Approved by": {
                                        "type": "string",
                                        "nullable": true,
                                        "maxLength": 500,
                                        "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                                      }
                                    }
                                  }
                                }
                              },
                              "createdAt": {
                                "description": "Timestamp of content item creation.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at"
                                },
                                "x-order": 7,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp of last content item modification.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at"
                                },
                                "x-order": 8,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deletedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Timestamp when the content item was soft-deleted.",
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
                              "createdBy": {
                                "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                                "x-go-name": "CreatedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_by",
                                  "json": "createdBy,omitempty"
                                },
                                "x-order": 10,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "mediaAssetIds": {
                                "type": "array",
                                "uniqueItems": true,
                                "maxItems": 20,
                                "x-go-type": "pq.StringArray",
                                "x-go-type-import": {
                                  "path": "github.com/lib/pq"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "items": {
                                  "type": "string",
                                  "format": "uuid",
                                  "description": "ID of a media_asset in the same organization."
                                },
                                "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "media_asset_ids",
                                  "json": "mediaAssetIds,omitempty"
                                },
                                "x-order": 11
                              },
                              "approved": {
                                "type": "boolean",
                                "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                                "default": false,
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "approved",
                                  "json": "approved"
                                },
                                "x-order": 12
                              },
                              "createdByClient": {
                                "type": "string",
                                "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_by_client",
                                  "json": "createdByClient,omitempty"
                                },
                                "x-order": 13
                              },
                              "approvalPolicy": {
                                "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "approval_policy",
                                  "json": "approvalPolicy,omitempty"
                                },
                                "x-order": 14,
                                "type": "string",
                                "enum": [
                                  "required",
                                  "not_required",
                                  "inherit"
                                ],
                                "x-enum-varnames": [
                                  "ApprovalPolicyRequired",
                                  "ApprovalPolicyNotRequired",
                                  "ApprovalPolicyInherit"
                                ]
                              },
                              "approvalRequired": {
                                "type": "boolean",
                                "readOnly": true,
                                "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "approval_required",
                                  "json": "approvalRequired,omitempty"
                                },
                                "x-order": 15
                              },
                              "approvalPolicySource": {
                                "type": "string",
                                "readOnly": true,
                                "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                                "enum": [
                                  "item",
                                  "workspace",
                                  "profile",
                                  "organization",
                                  "platform",
                                  "fallback"
                                ],
                                "x-enum-varnames": [
                                  "ApprovalPolicySourceItem",
                                  "ApprovalPolicySourceWorkspace",
                                  "ApprovalPolicySourceProfile",
                                  "ApprovalPolicySourceOrganization",
                                  "ApprovalPolicySourcePlatform",
                                  "ApprovalPolicySourceFallback"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "approval_policy_source",
                                  "json": "approvalPolicySource,omitempty"
                                },
                                "x-order": 16
                              },
                              "retractedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retracted_at",
                                  "json": "retractedAt,omitempty"
                                },
                                "x-order": 17
                              },
                              "retractedBy": {
                                "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                                "x-go-name": "RetractedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retracted_by",
                                  "json": "retractedBy,omitempty"
                                },
                                "x-order": 18,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "retractedByClient": {
                                "type": "string",
                                "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                                "maxLength": 255,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retracted_by_client",
                                  "json": "retractedByClient,omitempty"
                                },
                                "x-order": 19
                              },
                              "retractionReason": {
                                "type": "string",
                                "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                                "maxLength": 500,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "retraction_reason",
                                  "json": "retractionReason,omitempty"
                                },
                                "x-order": 20
                              }
                            }
                          },
                          "schedule": {
                            "x-go-type": "*schedulev1beta3.Schedule",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/schedule",
                              "name": "schedulev1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "schedule,omitempty"
                            },
                            "description": "The schedule, as listSchedules answers it, its live claim in `claim` when one is held. Always present in the routines view. In the posts view, the live schedule targeting the item; left out when none does or when withheld.",
                            "x-order": 2,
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
                                "description": "Server-generated schedule ID.",
                                "readOnly": true,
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
                                "readOnly": true,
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
                              "workspaceId": {
                                "description": "Workspace the schedule is linked to. Omitted when the schedule is not linked to a workspace.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "workspace_id",
                                  "json": "workspaceId,omitempty"
                                },
                                "x-order": 3,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "createdBy": {
                                "description": "ID of the user who owns the schedule: the user whose session created it, until that user is deleted. The schedule then passes to a live admin of the organization, else to another live member; with neither left it is soft-deleted. Server-managed, never client-settable.\n",
                                "readOnly": true,
                                "x-go-name": "CreatedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "owner"
                                },
                                "x-order": 4,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                                "description": "ID of the resource the schedule acts on, of type `targetType`, in the schedule's organization. Set together with `targetType` or not at all.\n",
                                "x-go-name": "TargetID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "target_id",
                                  "json": "targetId,omitempty"
                                },
                                "x-order": 8,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                                    "description": "Server-generated claim ID.",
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
                                    "description": "ID of the claimed resource.",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "resource_id"
                                    },
                                    "x-order": 4,
                                    "type": "string",
                                    "format": "uuid",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "claimantConnectionId": {
                                    "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                                    "x-go-name": "ClaimantConnectionID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "claimant_connection_id",
                                      "json": "claimantConnectionId,omitempty"
                                    },
                                    "x-order": 5,
                                    "type": "string",
                                    "format": "uuid",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "claimantUserId": {
                                    "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                                    "x-go-name": "ClaimantUserID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "claimant_user_id",
                                      "json": "claimantUserId,omitempty"
                                    },
                                    "x-order": 6,
                                    "type": "string",
                                    "format": "uuid",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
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
                                    "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                                    "x-go-name": "OutcomeEventID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "outcome_event_id",
                                      "json": "outcomeEventId,omitempty"
                                    },
                                    "x-order": 14,
                                    "type": "string",
                                    "format": "uuid",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "releasedBy": {
                                    "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                                    "x-go-name": "ReleasedBy",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "released_by",
                                      "json": "releasedBy,omitempty"
                                    },
                                    "x-order": 15,
                                    "type": "string",
                                    "format": "uuid",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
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
                                "description": "ID of the user who paused the schedule. Omitted when the schedule is not paused, or when that user was later purged. Server-managed.",
                                "readOnly": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "paused_by",
                                  "json": "pausedBy,omitempty"
                                },
                                "x-order": 23,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                                "description": "ID of the event that records the most recent attempt (the `outcomeEventId` its claim release reported; see the event construct), so the run's detail is one read away. Omitted when the release reported none, or when that event was later deleted. Server-managed.\n",
                                "x-go-name": "LastOutcomeEventID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "last_outcome_event_id",
                                  "json": "lastOutcomeEventId,omitempty"
                                },
                                "x-order": 33,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                          "claim": {
                            "x-go-type": "*claimv1beta3.Claim",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/claim",
                              "name": "claimv1beta3"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "claim,omitempty"
                            },
                            "description": "Posts view only: the content item's own live claim (`resourceType` `content_item`), left out when none is held or when withheld.",
                            "x-order": 3,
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
                                "description": "Server-generated claim ID.",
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
                                "description": "ID of the claimed resource.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "resource_id"
                                },
                                "x-order": 4,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "claimantConnectionId": {
                                "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                                "x-go-name": "ClaimantConnectionID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_connection_id",
                                  "json": "claimantConnectionId,omitempty"
                                },
                                "x-order": 5,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "claimantUserId": {
                                "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                                "x-go-name": "ClaimantUserID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_user_id",
                                  "json": "claimantUserId,omitempty"
                                },
                                "x-order": 6,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                                "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                                "x-go-name": "OutcomeEventID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome_event_id",
                                  "json": "outcomeEventId,omitempty"
                                },
                                "x-order": 14,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "releasedBy": {
                                "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                                "x-go-name": "ReleasedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "released_by",
                                  "json": "releasedBy,omitempty"
                                },
                                "x-order": 15,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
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
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 4
                    },
                    "withheld": {
                      "type": "array",
                      "description": "The embedded parts left out of every row of this page because the caller may not read them, by name. Empty when nothing was left out, and always empty in the routines view.",
                      "maxItems": 2,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "description": "An embedded part of a posts row that can be withheld: `schedule` (without View Schedules) or `claim` (without View Claims).",
                        "enum": [
                          "schedule",
                          "claim"
                        ],
                        "x-enum-varnames": [
                          "BlowhornDesktopActivityPartSchedule",
                          "BlowhornDesktopActivityPartClaim"
                        ]
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 5
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Send it back as `cursor`, with the same `view`, for the next page; null on the last page.",
                      "x-order": 6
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
    },
    "/api/blowhorn/desktop/revision": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "blowhornDesktop"
        ],
        "summary": "Get the Blowhorn desktop revision token",
        "operationId": "getBlowhornDesktopRevision",
        "description": "Answers the revision token of the session organization's desktop\ndata, the same token getBlowhornDesktopShell answers in `revision`\nand listBlowhornDesktopActivity in each page's `revision`. The token\nchanges whenever data the shell or the activity read serves changes,\nincluding a live claim passing its `expiresAt`. A client keeps the\ntoken it last read and refetches the larger reads only when this\nread answers a different one; it compares tokens for equality and\nnever parses them. The read does a small, bounded amount of\ndatabase work and answers no record data.\nOrganization scope: the session organization (X-Current-Orgid, then\nthe user's selected organization). The caller must be a live member\nof it, checked in SQL; any other organization answers the same 404\nwhether it exists or not.\nAuthorization: live membership only, checked on this request with no\nauthorization cache. The token carries no record data, so no\npermission key is required; it changes for data the caller may not\nread as well, which discloses only that the organization's desktop\ndata changed.\nAn `X-Current-Orgid` that is not a UUID answers 400.\n",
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
            "description": "The revision token of the session organization's desktop data",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The revision token of the session organization's desktop data.",
                  "additionalProperties": false,
                  "required": [
                    "organizationId",
                    "revision"
                  ],
                  "properties": {
                    "organizationId": {
                      "description": "The organization the token describes, the session organization the call resolved to.",
                      "x-go-name": "OrganizationID",
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "revision": {
                      "x-order": 2,
                      "type": "string",
                      "description": "Opaque revision token of the session organization's desktop data. It changes whenever data the shell or the activity read serves changes. Clients compare tokens for equality only and never parse or order them; two different tokens say only that something changed.",
                      "minLength": 1,
                      "maxLength": 128,
                      "pattern": "^[A-Za-z0-9._~-]+$"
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
      "view": {
        "name": "view",
        "in": "query",
        "required": true,
        "description": "Which activity to list: `posts` (content items) or `routines` (schedules). Required; any other value answers 400.",
        "schema": {
          "type": "string",
          "description": "The activity view, `posts` (content items) or `routines` (schedules).",
          "enum": [
            "posts",
            "routines"
          ],
          "x-enum-varnames": [
            "BlowhornDesktopViewPosts",
            "BlowhornDesktopViewRoutines"
          ]
        }
      }
    },
    "schemas": {
      "BlowhornDesktopShell": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Blowhorn Desktop Shell Schema",
        "description": "Everything the Blowhorn desktop shell shows for the session organization,\nin one read (getBlowhornDesktopShell): the organization's preferences\n(with its schedule pause), its schedule stop, the profiles the caller can\nsee with the accounts each acts through and their connection status, the\norganization's members, the counts the desktop shows and the revision\ntoken of the organization's desktop data. Nothing is stored: every call\nassembles the answer from the rows the existing routes serve, so this\nconstruct declares no `id`, `createdAt`, `updatedAt` or `deletedAt`.\nEach embedded object is the existing construct its own route answers, with\nthe same field values: `preferences` is getOrgPreferences'\n`preferences`, `scheduleStop` is getOrgScheduleStop's answer, each\n`profiles[].profile` is a getProfiles item and each member is the\nSearchableUser projection of a getUsersForOrg item. An account is a\nsecret-free projection of the Connection the connection routes answer\n(BlowhornDesktopAccount). No part carries a secret, a token, a credential\nor key material. A part the caller may not read is named in `withheld`\nand left out; a part that failed to read fails the whole call (500), so a\nserved answer never drops a part silently. See\ndocs/blowhorn-desktop-contract.md.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "revision",
          "preferences",
          "profiles",
          "members",
          "counts",
          "withheld"
        ],
        "properties": {
          "organizationId": {
            "description": "The organization the answer describes, the session organization the call resolved to.",
            "x-go-name": "OrganizationID",
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "revision": {
            "description": "The revision token of the organization's desktop data, read in the same database snapshot as every other part, so it describes exactly the data answered. getBlowhornDesktopRevision answers the same token while that data is unchanged.",
            "x-order": 2,
            "type": "string",
            "minLength": 1,
            "maxLength": 128,
            "pattern": "^[A-Za-z0-9._~-]+$"
          },
          "preferences": {
            "x-go-type": "organizationv1beta2.Preferences",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta2/organization",
              "name": "organizationv1beta2"
            },
            "x-go-type-skip-optional-pointer": true,
            "description": "The organization's preferences, byte for byte the `preferences` member getOrgPreferences answers a live member of the organization: the branding members, `riskDefaults` and the organization-wide `schedulePause`. Like that route it never carries the schedule stop, which is `scheduleStop` here.",
            "x-order": 3,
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
          "scheduleStop": {
            "x-go-type": "*schedule_stopv1beta3.ScheduleStop",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/schedule_stop",
              "name": "schedule_stopv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "scheduleStop,omitempty"
            },
            "description": "The organization-wide schedule stop, as getOrgScheduleStop answers it (unset reads as `stopped` false). Present when the caller holds View Schedules (Workflow Management / Schedules) in the organization, the key getOrgScheduleStop requires; otherwise left out and `stop` is in `withheld`.",
            "x-order": 4,
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Schedule Stop Schema",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "stopped"
            ],
            "properties": {
              "stopped": {
                "type": "boolean",
                "description": "Whether every acting process in the organization is stopped.",
                "x-order": 1
              },
              "reason": {
                "type": "string",
                "maxLength": 1000,
                "description": "Reason given for the stop. Cleared when the stop is lifted.",
                "x-oapi-codegen-extra-tags": {
                  "db": "stop_reason"
                },
                "x-order": 2
              },
              "raisedPause": {
                "type": "boolean",
                "description": "Whether this stop raised the organization-wide schedule pause. Recorded by the server when the stop is set; cleared when the stop is lifted.",
                "x-oapi-codegen-extra-tags": {
                  "db": "stop_raised_pause"
                },
                "x-order": 3
              },
              "stoppedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the stop was set. Server-managed; recorded when `stopped` turns true and cleared when it is lifted.",
                "x-oapi-codegen-extra-tags": {
                  "db": "stopped_at"
                },
                "x-order": 4
              },
              "stoppedBy": {
                "type": "string",
                "maxLength": 255,
                "description": "Identity that set the stop. Server-managed; recorded when `stopped` turns true and cleared when it is lifted.",
                "x-oapi-codegen-extra-tags": {
                  "db": "stopped_by"
                },
                "x-order": 5
              }
            }
          },
          "profiles": {
            "type": "array",
            "description": "The live profiles the caller can see in the organization under getProfiles' rules, each with the accounts it acts through, newest `updatedAt` first, then by `id`. At most 1000; when `counts.profiles` is larger, the list holds the first 1000 in that order and a client reads the rest from getProfiles.",
            "maxItems": 1000,
            "items": {
              "type": "object",
              "description": "A profile the caller can see, with the accounts it acts through.",
              "additionalProperties": false,
              "required": [
                "profile",
                "accountsVisible",
                "accounts"
              ],
              "properties": {
                "profile": {
                  "description": "The profile, as getProfiles answers it.",
                  "x-go-type": "profilev1beta3.Profile",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/profile",
                    "name": "profilev1beta3"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-order": 1,
                  "$id": "https://schemas.meshery.io/profile.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Profile",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "schemaVersion": "profiles.meshery.io/v1beta3",
                    "name": "jane",
                    "description": "Profile for Jane's accounts and settings.",
                    "organizationId": "00000000-0000-0000-0000-000000000000",
                    "owner": "00000000-0000-0000-0000-000000000000",
                    "userId": "00000000-0000-0000-0000-000000000000",
                    "metadata": {},
                    "createdAt": "0001-01-01T00:00:00Z",
                    "updatedAt": "0001-01-01T00:00:00Z",
                    "deletedAt": null
                  },
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "organizationId",
                    "owner",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated profile ID.",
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
                      "description": "Specifies the version of the schema to which the profile conforms.",
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "json": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "profiles.meshery.io/v1beta3",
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
                      "type": "string",
                      "description": "Name of the profile, typically its short handle. Not unique; like environment names, two profiles may share one.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 3,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name"
                      }
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the profile.",
                      "maxLength": 1000,
                      "x-order": 5,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      }
                    },
                    "organizationId": {
                      "description": "Owning organization ID. Fixed at creation.",
                      "x-order": 6,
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
                    "owner": {
                      "description": "ID of the user who owns the profile. Defaults to the creating user. The owner, or a holder of the Edit Profile key in a workspace the profile is assigned to, may transfer it. When the owner's account is deleted, ownership passes on by the same succession rule that applies to designs.",
                      "x-order": 7,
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
                    "userId": {
                      "description": "ID of the user this profile represents, when it represents a user. Absent for a profile that represents no user account, such as a brand. Not unique: a user may be represented by more than one profile.",
                      "x-order": 8,
                      "x-go-name": "UserID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "user_id",
                        "json": "userId,omitempty"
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
                      "description": "Free-form settings of the profile, stored as a JSON blob.",
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the profile was created.",
                      "x-order": 10,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the profile was last updated.",
                      "x-order": 11,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the profile was soft-deleted. Null while the profile remains active.",
                      "nullable": true,
                      "x-order": 12,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "name": "core",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                },
                "accountsVisible": {
                  "type": "boolean",
                  "description": "Whether the caller may list this profile's accounts under getProfileConnectionMappings' rules (with View Profiles, every visible profile; without it, only owned profiles; a profile that only represents the caller, never). When false, `accounts` is empty because it was withheld, not because none are linked.",
                  "x-order": 2
                },
                "accounts": {
                  "type": "array",
                  "description": "The live connections linked to the profile by live profile-to-connection links, ordered by connection `id`. Empty when none are linked or when `accountsVisible` is false. At most 200; a profile with more lists the first 200 in that order, and a client reads the rest from getProfileConnections.",
                  "maxItems": 200,
                  "items": {
                    "type": "object",
                    "description": "An account a profile acts through: a secret-free projection of the Connection the connection routes (getConnections, getProfileConnections) answer. Every field carries the value the Connection's field of the same name carries there, `status` included (for a desktop connection, its heartbeat liveness as those routes present it). It carries no secret: `credentialId` names the credential that holds the account's secret, which stays readable only through getCredentialById under its own rules, and `metadata` keeps only the keys DestinationConnectionMetadata declares (`url`, `userId` and `expiresAt`); every other metadata key a connection can hold (install details, provider tokens) is left out. The connection's `description`, `credentialSchema`, `connectionSchema`, `styles`, `transitionMap`, `modelReference` and `environments` are not part of it.",
                    "additionalProperties": false,
                    "required": [
                      "id",
                      "name",
                      "kind",
                      "type",
                      "subType",
                      "status",
                      "organizationId"
                    ],
                    "properties": {
                      "id": {
                        "description": "Connection ID.",
                        "x-go-name": "ID",
                        "x-order": 1,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "name": {
                        "type": "string",
                        "description": "Connection name, typically the account's handle.",
                        "minLength": 1,
                        "maxLength": 255,
                        "x-order": 2
                      },
                      "kind": {
                        "type": "string",
                        "description": "Connection kind, the platform for an account (for example `linkedin` or `x`).",
                        "maxLength": 255,
                        "x-order": 3
                      },
                      "type": {
                        "type": "string",
                        "description": "Connection type, for example `platform`.",
                        "maxLength": 255,
                        "x-order": 4
                      },
                      "subType": {
                        "type": "string",
                        "description": "Connection subtype.",
                        "maxLength": 255,
                        "x-order": 5
                      },
                      "status": {
                        "type": "string",
                        "description": "Connection status as the connection routes present it, for example `connected` or `disconnected`.",
                        "maxLength": 255,
                        "x-order": 6
                      },
                      "url": {
                        "type": "string",
                        "format": "uri",
                        "description": "The connection's `url`, when it has one.",
                        "maxLength": 2048,
                        "x-order": 7
                      },
                      "credentialId": {
                        "description": "ID of the credential that holds the account's secret, when one is associated. A reference only; the secret is read through getCredentialById under that route's own rules and never appears in this answer.",
                        "x-go-name": "CredentialID",
                        "x-order": 8,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "metadata": {
                        "x-order": 9,
                        "type": "object",
                        "description": "The keys of the connection's `metadata` that DestinationConnectionMetadata declares, with the values the connection holds; a key the connection does not hold is left out. No other metadata key is carried.",
                        "additionalProperties": false,
                        "properties": {
                          "url": {
                            "type": "string",
                            "description": "The account's absolute https URL on its platform.",
                            "maxLength": 2048,
                            "x-order": 1
                          },
                          "userId": {
                            "type": "string",
                            "description": "The platform's durable identifier of the account, when known.",
                            "x-id-format": "external",
                            "minLength": 1,
                            "maxLength": 512,
                            "x-order": 2
                          },
                          "expiresAt": {
                            "description": "When the account's sign-in ends, as the client last read it; a time in the past means signed out.",
                            "x-go-type": "connectionv1beta3.SignInExpiresAt",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/connection",
                              "name": "connectionv1beta3"
                            },
                            "x-order": 3,
                            "type": "string",
                            "format": "date-time"
                          }
                        }
                      },
                      "owner": {
                        "description": "ID of the user who registered the connection.",
                        "x-order": 10,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "organizationId": {
                        "description": "The organization the connection belongs to.",
                        "x-go-name": "OrganizationID",
                        "x-order": 11,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "createdAt": {
                        "description": "When the connection was created.",
                        "x-order": 12,
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "updatedAt": {
                        "description": "When the connection was last updated.",
                        "x-order": 13,
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      }
                    }
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-order": 3
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 5
          },
          "members": {
            "type": "array",
            "description": "The live members of the organization, as getUsersForOrg lists them to a live member, each in the SearchableUser projection (id, name, username, email, avatar), most recent `lastLoginTime` first, then by `id`. A member's roles, preferences and login metadata are not part of it. At most 1000; when `counts.members` is larger, the list holds the first 1000 in that order and a client reads the rest from getUsersForOrg.",
            "maxItems": 1000,
            "items": {
              "x-go-type": "userv1beta3.SearchableUser",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/user",
                "name": "userv1beta3"
              },
              "type": "object",
              "additionalProperties": false,
              "description": "Minimal collaboration projection of User served by the authenticated user-search endpoints (people-picker flows such as sharing a design). Carries just enough to identify and display a person - name, username, email, avatar - and deliberately excludes roles, organization and team membership, preferences, and login metadata.",
              "required": [
                "id"
              ],
              "properties": {
                "id": {
                  "description": "Unique identifier for the user",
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
                "userId": {
                  "deprecated": true,
                  "description": "Deprecated duplicate of id kept for consumers that predate the retirement of the legacy user_id column; always equals id.",
                  "x-go-name": "UserID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_id",
                    "json": "userId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "username": {
                  "type": "string",
                  "maxLength": 200,
                  "description": "Public username of the user",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "username",
                    "json": "username,omitempty"
                  }
                },
                "firstName": {
                  "type": "string",
                  "maxLength": 200,
                  "description": "User's first name",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "first_name",
                    "json": "firstName,omitempty"
                  }
                },
                "lastName": {
                  "type": "string",
                  "maxLength": 300,
                  "description": "User's last name",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_name",
                    "json": "lastName,omitempty"
                  }
                },
                "email": {
                  "type": "string",
                  "format": "email",
                  "maxLength": 300,
                  "description": "User's email address",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "email",
                    "json": "email,omitempty"
                  }
                },
                "avatarUrl": {
                  "type": "string",
                  "format": "uri",
                  "maxLength": 500,
                  "description": "URL to user's avatar image",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "avatar_url",
                    "json": "avatarUrl,omitempty"
                  }
                },
                "deletedAt": {
                  "description": "Timestamp when the user record was soft-deleted (null if not deleted)",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "meshcore.NullTime",
                  "x-go-type-import": {
                    "name": "meshcore",
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type-skip-optional-pointer": true
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 6
          },
          "counts": {
            "description": "The counts the desktop shows; a count the caller may not read is left out and named in `withheld`.",
            "x-order": 7,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "profiles",
              "members"
            ],
            "properties": {
              "profiles": {
                "type": "integer",
                "description": "Live profiles the caller can see (getProfiles' `totalCount`).",
                "minimum": 0,
                "x-order": 1
              },
              "members": {
                "type": "integer",
                "description": "Live members of the organization (getUsersForOrg's `totalCount`).",
                "minimum": 0,
                "x-order": 2
              },
              "posts": {
                "type": "integer",
                "description": "Live content items of the organization (listContentItems' `totalCount`). Withheld as `posts`.",
                "minimum": 0,
                "x-order": 3
              },
              "routines": {
                "type": "integer",
                "description": "Live schedules of the organization (listSchedules' `totalCount`). Withheld as `routines`.",
                "minimum": 0,
                "x-order": 4
              }
            }
          },
          "withheld": {
            "type": "array",
            "description": "The parts left out because the caller may not read them from the route that serves them today, by name. Empty when nothing was left out. A part named here is absent, never null and never an empty stand-in.",
            "maxItems": 3,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "description": "A part of the shell that can be withheld: `stop` (the `scheduleStop` member, without View Schedules), `posts` (`counts.posts`, without View Content Items or the organization's Blowhorn browser automation plan feature) and `routines` (`counts.routines`, without View Schedules).",
              "enum": [
                "stop",
                "posts",
                "routines"
              ],
              "x-enum-varnames": [
                "BlowhornDesktopShellPartStop",
                "BlowhornDesktopShellPartPosts",
                "BlowhornDesktopShellPartRoutines"
              ]
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 8
          }
        }
      },
      "BlowhornDesktopRevisionToken": {
        "type": "string",
        "description": "Opaque revision token of the session organization's desktop data. It changes whenever data the shell or the activity read serves changes. Clients compare tokens for equality only and never parse or order them; two different tokens say only that something changed.",
        "minLength": 1,
        "maxLength": 128,
        "pattern": "^[A-Za-z0-9._~-]+$"
      },
      "BlowhornDesktopRevision": {
        "type": "object",
        "description": "The revision token of the session organization's desktop data.",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "revision"
        ],
        "properties": {
          "organizationId": {
            "description": "The organization the token describes, the session organization the call resolved to.",
            "x-go-name": "OrganizationID",
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "revision": {
            "x-order": 2,
            "type": "string",
            "description": "Opaque revision token of the session organization's desktop data. It changes whenever data the shell or the activity read serves changes. Clients compare tokens for equality only and never parse or order them; two different tokens say only that something changed.",
            "minLength": 1,
            "maxLength": 128,
            "pattern": "^[A-Za-z0-9._~-]+$"
          }
        }
      },
      "BlowhornDesktopShellPart": {
        "type": "string",
        "description": "A part of the shell that can be withheld: `stop` (the `scheduleStop` member, without View Schedules), `posts` (`counts.posts`, without View Content Items or the organization's Blowhorn browser automation plan feature) and `routines` (`counts.routines`, without View Schedules).",
        "enum": [
          "stop",
          "posts",
          "routines"
        ],
        "x-enum-varnames": [
          "BlowhornDesktopShellPartStop",
          "BlowhornDesktopShellPartPosts",
          "BlowhornDesktopShellPartRoutines"
        ]
      },
      "BlowhornDesktopProfile": {
        "type": "object",
        "description": "A profile the caller can see, with the accounts it acts through.",
        "additionalProperties": false,
        "required": [
          "profile",
          "accountsVisible",
          "accounts"
        ],
        "properties": {
          "profile": {
            "description": "The profile, as getProfiles answers it.",
            "x-go-type": "profilev1beta3.Profile",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/profile",
              "name": "profilev1beta3"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 1,
            "$id": "https://schemas.meshery.io/profile.yaml",
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Profile",
            "additionalProperties": false,
            "type": "object",
            "example": {
              "id": "00000000-0000-0000-0000-000000000000",
              "schemaVersion": "profiles.meshery.io/v1beta3",
              "name": "jane",
              "description": "Profile for Jane's accounts and settings.",
              "organizationId": "00000000-0000-0000-0000-000000000000",
              "owner": "00000000-0000-0000-0000-000000000000",
              "userId": "00000000-0000-0000-0000-000000000000",
              "metadata": {},
              "createdAt": "0001-01-01T00:00:00Z",
              "updatedAt": "0001-01-01T00:00:00Z",
              "deletedAt": null
            },
            "required": [
              "id",
              "schemaVersion",
              "name",
              "organizationId",
              "owner",
              "createdAt",
              "updatedAt"
            ],
            "properties": {
              "id": {
                "description": "Server-generated profile ID.",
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
                "description": "Specifies the version of the schema to which the profile conforms.",
                "x-order": 2,
                "x-oapi-codegen-extra-tags": {
                  "json": "schemaVersion",
                  "db": "-",
                  "gorm": "-"
                },
                "default": "profiles.meshery.io/v1beta3",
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
                "type": "string",
                "description": "Name of the profile, typically its short handle. Not unique; like environment names, two profiles may share one.",
                "minLength": 1,
                "maxLength": 255,
                "x-order": 3,
                "x-oapi-codegen-extra-tags": {
                  "db": "name",
                  "json": "name"
                }
              },
              "description": {
                "type": "string",
                "description": "Description of the profile.",
                "maxLength": 1000,
                "x-order": 5,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "description",
                  "json": "description,omitempty"
                }
              },
              "organizationId": {
                "description": "Owning organization ID. Fixed at creation.",
                "x-order": 6,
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
              "owner": {
                "description": "ID of the user who owns the profile. Defaults to the creating user. The owner, or a holder of the Edit Profile key in a workspace the profile is assigned to, may transfer it. When the owner's account is deleted, ownership passes on by the same succession rule that applies to designs.",
                "x-order": 7,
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
              "userId": {
                "description": "ID of the user this profile represents, when it represents a user. Absent for a profile that represents no user account, such as a brand. Not unique: a user may be represented by more than one profile.",
                "x-order": 8,
                "x-go-name": "UserID",
                "x-oapi-codegen-extra-tags": {
                  "db": "user_id",
                  "json": "userId,omitempty"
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
                "description": "Free-form settings of the profile, stored as a JSON blob.",
                "x-order": 9,
                "x-go-type": "core.Map",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "metadata",
                  "json": "metadata"
                }
              },
              "createdAt": {
                "description": "Timestamp when the profile was created.",
                "x-order": 10,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at",
                  "json": "createdAt"
                },
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updatedAt": {
                "description": "Timestamp when the profile was last updated.",
                "x-order": 11,
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at",
                  "json": "updatedAt"
                },
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "deletedAt": {
                "description": "Timestamp when the profile was soft-deleted. Null while the profile remains active.",
                "nullable": true,
                "x-order": 12,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "name": "core",
                  "path": "github.com/meshery/schemas/models/core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "json": "deletedAt,omitempty"
                },
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            }
          },
          "accountsVisible": {
            "type": "boolean",
            "description": "Whether the caller may list this profile's accounts under getProfileConnectionMappings' rules (with View Profiles, every visible profile; without it, only owned profiles; a profile that only represents the caller, never). When false, `accounts` is empty because it was withheld, not because none are linked.",
            "x-order": 2
          },
          "accounts": {
            "type": "array",
            "description": "The live connections linked to the profile by live profile-to-connection links, ordered by connection `id`. Empty when none are linked or when `accountsVisible` is false. At most 200; a profile with more lists the first 200 in that order, and a client reads the rest from getProfileConnections.",
            "maxItems": 200,
            "items": {
              "type": "object",
              "description": "An account a profile acts through: a secret-free projection of the Connection the connection routes (getConnections, getProfileConnections) answer. Every field carries the value the Connection's field of the same name carries there, `status` included (for a desktop connection, its heartbeat liveness as those routes present it). It carries no secret: `credentialId` names the credential that holds the account's secret, which stays readable only through getCredentialById under its own rules, and `metadata` keeps only the keys DestinationConnectionMetadata declares (`url`, `userId` and `expiresAt`); every other metadata key a connection can hold (install details, provider tokens) is left out. The connection's `description`, `credentialSchema`, `connectionSchema`, `styles`, `transitionMap`, `modelReference` and `environments` are not part of it.",
              "additionalProperties": false,
              "required": [
                "id",
                "name",
                "kind",
                "type",
                "subType",
                "status",
                "organizationId"
              ],
              "properties": {
                "id": {
                  "description": "Connection ID.",
                  "x-go-name": "ID",
                  "x-order": 1,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "name": {
                  "type": "string",
                  "description": "Connection name, typically the account's handle.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-order": 2
                },
                "kind": {
                  "type": "string",
                  "description": "Connection kind, the platform for an account (for example `linkedin` or `x`).",
                  "maxLength": 255,
                  "x-order": 3
                },
                "type": {
                  "type": "string",
                  "description": "Connection type, for example `platform`.",
                  "maxLength": 255,
                  "x-order": 4
                },
                "subType": {
                  "type": "string",
                  "description": "Connection subtype.",
                  "maxLength": 255,
                  "x-order": 5
                },
                "status": {
                  "type": "string",
                  "description": "Connection status as the connection routes present it, for example `connected` or `disconnected`.",
                  "maxLength": 255,
                  "x-order": 6
                },
                "url": {
                  "type": "string",
                  "format": "uri",
                  "description": "The connection's `url`, when it has one.",
                  "maxLength": 2048,
                  "x-order": 7
                },
                "credentialId": {
                  "description": "ID of the credential that holds the account's secret, when one is associated. A reference only; the secret is read through getCredentialById under that route's own rules and never appears in this answer.",
                  "x-go-name": "CredentialID",
                  "x-order": 8,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "metadata": {
                  "x-order": 9,
                  "type": "object",
                  "description": "The keys of the connection's `metadata` that DestinationConnectionMetadata declares, with the values the connection holds; a key the connection does not hold is left out. No other metadata key is carried.",
                  "additionalProperties": false,
                  "properties": {
                    "url": {
                      "type": "string",
                      "description": "The account's absolute https URL on its platform.",
                      "maxLength": 2048,
                      "x-order": 1
                    },
                    "userId": {
                      "type": "string",
                      "description": "The platform's durable identifier of the account, when known.",
                      "x-id-format": "external",
                      "minLength": 1,
                      "maxLength": 512,
                      "x-order": 2
                    },
                    "expiresAt": {
                      "description": "When the account's sign-in ends, as the client last read it; a time in the past means signed out.",
                      "x-go-type": "connectionv1beta3.SignInExpiresAt",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/connection",
                        "name": "connectionv1beta3"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "date-time"
                    }
                  }
                },
                "owner": {
                  "description": "ID of the user who registered the connection.",
                  "x-order": 10,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "organizationId": {
                  "description": "The organization the connection belongs to.",
                  "x-go-name": "OrganizationID",
                  "x-order": 11,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "When the connection was created.",
                  "x-order": 12,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "When the connection was last updated.",
                  "x-order": 13,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 3
          }
        }
      },
      "BlowhornDesktopAccount": {
        "type": "object",
        "description": "An account a profile acts through: a secret-free projection of the Connection the connection routes (getConnections, getProfileConnections) answer. Every field carries the value the Connection's field of the same name carries there, `status` included (for a desktop connection, its heartbeat liveness as those routes present it). It carries no secret: `credentialId` names the credential that holds the account's secret, which stays readable only through getCredentialById under its own rules, and `metadata` keeps only the keys DestinationConnectionMetadata declares (`url`, `userId` and `expiresAt`); every other metadata key a connection can hold (install details, provider tokens) is left out. The connection's `description`, `credentialSchema`, `connectionSchema`, `styles`, `transitionMap`, `modelReference` and `environments` are not part of it.",
        "additionalProperties": false,
        "required": [
          "id",
          "name",
          "kind",
          "type",
          "subType",
          "status",
          "organizationId"
        ],
        "properties": {
          "id": {
            "description": "Connection ID.",
            "x-go-name": "ID",
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "name": {
            "type": "string",
            "description": "Connection name, typically the account's handle.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 2
          },
          "kind": {
            "type": "string",
            "description": "Connection kind, the platform for an account (for example `linkedin` or `x`).",
            "maxLength": 255,
            "x-order": 3
          },
          "type": {
            "type": "string",
            "description": "Connection type, for example `platform`.",
            "maxLength": 255,
            "x-order": 4
          },
          "subType": {
            "type": "string",
            "description": "Connection subtype.",
            "maxLength": 255,
            "x-order": 5
          },
          "status": {
            "type": "string",
            "description": "Connection status as the connection routes present it, for example `connected` or `disconnected`.",
            "maxLength": 255,
            "x-order": 6
          },
          "url": {
            "type": "string",
            "format": "uri",
            "description": "The connection's `url`, when it has one.",
            "maxLength": 2048,
            "x-order": 7
          },
          "credentialId": {
            "description": "ID of the credential that holds the account's secret, when one is associated. A reference only; the secret is read through getCredentialById under that route's own rules and never appears in this answer.",
            "x-go-name": "CredentialID",
            "x-order": 8,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "metadata": {
            "x-order": 9,
            "type": "object",
            "description": "The keys of the connection's `metadata` that DestinationConnectionMetadata declares, with the values the connection holds; a key the connection does not hold is left out. No other metadata key is carried.",
            "additionalProperties": false,
            "properties": {
              "url": {
                "type": "string",
                "description": "The account's absolute https URL on its platform.",
                "maxLength": 2048,
                "x-order": 1
              },
              "userId": {
                "type": "string",
                "description": "The platform's durable identifier of the account, when known.",
                "x-id-format": "external",
                "minLength": 1,
                "maxLength": 512,
                "x-order": 2
              },
              "expiresAt": {
                "description": "When the account's sign-in ends, as the client last read it; a time in the past means signed out.",
                "x-go-type": "connectionv1beta3.SignInExpiresAt",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/connection",
                  "name": "connectionv1beta3"
                },
                "x-order": 3,
                "type": "string",
                "format": "date-time"
              }
            }
          },
          "owner": {
            "description": "ID of the user who registered the connection.",
            "x-order": 10,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "organizationId": {
            "description": "The organization the connection belongs to.",
            "x-go-name": "OrganizationID",
            "x-order": 11,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "When the connection was created.",
            "x-order": 12,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "When the connection was last updated.",
            "x-order": 13,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "BlowhornDesktopAccountMetadata": {
        "type": "object",
        "description": "The keys of the connection's `metadata` that DestinationConnectionMetadata declares, with the values the connection holds; a key the connection does not hold is left out. No other metadata key is carried.",
        "additionalProperties": false,
        "properties": {
          "url": {
            "type": "string",
            "description": "The account's absolute https URL on its platform.",
            "maxLength": 2048,
            "x-order": 1
          },
          "userId": {
            "type": "string",
            "description": "The platform's durable identifier of the account, when known.",
            "x-id-format": "external",
            "minLength": 1,
            "maxLength": 512,
            "x-order": 2
          },
          "expiresAt": {
            "description": "When the account's sign-in ends, as the client last read it; a time in the past means signed out.",
            "x-go-type": "connectionv1beta3.SignInExpiresAt",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/connection",
              "name": "connectionv1beta3"
            },
            "x-order": 3,
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "BlowhornDesktopCounts": {
        "type": "object",
        "description": "The counts the desktop shows, each the `totalCount` its list route answers the caller. A count the caller may not read is left out and named in the shell's `withheld`.",
        "additionalProperties": false,
        "required": [
          "profiles",
          "members"
        ],
        "properties": {
          "profiles": {
            "type": "integer",
            "description": "Live profiles the caller can see (getProfiles' `totalCount`).",
            "minimum": 0,
            "x-order": 1
          },
          "members": {
            "type": "integer",
            "description": "Live members of the organization (getUsersForOrg's `totalCount`).",
            "minimum": 0,
            "x-order": 2
          },
          "posts": {
            "type": "integer",
            "description": "Live content items of the organization (listContentItems' `totalCount`). Withheld as `posts`.",
            "minimum": 0,
            "x-order": 3
          },
          "routines": {
            "type": "integer",
            "description": "Live schedules of the organization (listSchedules' `totalCount`). Withheld as `routines`.",
            "minimum": 0,
            "x-order": 4
          }
        }
      },
      "BlowhornDesktopView": {
        "type": "string",
        "description": "The activity view, `posts` (content items) or `routines` (schedules).",
        "enum": [
          "posts",
          "routines"
        ],
        "x-enum-varnames": [
          "BlowhornDesktopViewPosts",
          "BlowhornDesktopViewRoutines"
        ]
      },
      "BlowhornDesktopActivityPart": {
        "type": "string",
        "description": "An embedded part of a posts row that can be withheld: `schedule` (without View Schedules) or `claim` (without View Claims).",
        "enum": [
          "schedule",
          "claim"
        ],
        "x-enum-varnames": [
          "BlowhornDesktopActivityPartSchedule",
          "BlowhornDesktopActivityPartClaim"
        ]
      },
      "BlowhornDesktopActivityRow": {
        "type": "object",
        "description": "One activity row. In the posts view: `contentItem`, its `schedule` when a live schedule targets it, and its own live `claim` when one is held. In the routines view: `schedule` only, its live claim in `schedule.claim`.",
        "additionalProperties": false,
        "properties": {
          "contentItem": {
            "description": "The content item, as listContentItems answers it. Posts view only, always present there.",
            "x-go-type": "*content_itemv1beta3.ContentItem",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/content_item",
              "name": "content_itemv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "contentItem,omitempty"
            },
            "x-order": 1,
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Content Item Schema",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "organizationId",
              "profile",
              "rowNumber",
              "fingerprint",
              "createdAt",
              "updatedAt"
            ],
            "properties": {
              "id": {
                "description": "Server-generated content item ID.",
                "x-oapi-codegen-extra-tags": {
                  "db": "id"
                },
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
              "profile": {
                "type": "string",
                "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                "minLength": 1,
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "profile"
                },
                "x-order": 3
              },
              "rowNumber": {
                "type": "integer",
                "description": "Row number of the content item, unique across the live content items of the organization.",
                "minimum": 1,
                "x-oapi-codegen-extra-tags": {
                  "db": "row_number"
                },
                "x-order": 4
              },
              "fingerprint": {
                "type": "string",
                "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                "minLength": 1,
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "fingerprint"
                },
                "x-order": 5
              },
              "data": {
                "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                "x-go-type": "core.Map",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "data"
                },
                "x-order": 6,
                "type": "object",
                "additionalProperties": true,
                "properties": {
                  "platform": {
                    "type": "string",
                    "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                    "enum": [
                      "linkedin",
                      "x",
                      "twitter",
                      "reddit",
                      "hn",
                      "slack",
                      "bluesky",
                      "github",
                      "youtube",
                      "layer5",
                      "meshery"
                    ],
                    "x-enum-varnames": [
                      "ContentItemPlatformLinkedin",
                      "ContentItemPlatformX",
                      "ContentItemPlatformTwitter",
                      "ContentItemPlatformReddit",
                      "ContentItemPlatformHn",
                      "ContentItemPlatformSlack",
                      "ContentItemPlatformBluesky",
                      "ContentItemPlatformGithub",
                      "ContentItemPlatformYoutube",
                      "ContentItemPlatformLayer5",
                      "ContentItemPlatformMeshery"
                    ]
                  },
                  "approved": {
                    "type": "boolean",
                    "nullable": true,
                    "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                  },
                  "promote_on": {
                    "type": "string",
                    "format": "date-time",
                    "nullable": true,
                    "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                  },
                  "message_text": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 40000,
                    "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                  },
                  "title": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 300,
                    "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                  },
                  "destination": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                  },
                  "encoded_post": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 40000,
                    "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                  },
                  "image_url": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "pattern": "^(https?://\\S+)?$",
                    "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                  },
                  "video_url": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "pattern": "^(https?://\\S+)?$",
                    "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                  },
                  "gdrive_link": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "pattern": "^(https?://\\S+)?$",
                    "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                  },
                  "amplify": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                  },
                  "comment_on": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 2048,
                    "pattern": "^(https?://\\S+)?$",
                    "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                  },
                  "date_promoted": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 65535,
                    "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                  },
                  "promotion_link": {
                    "type": "string",
                    "nullable": true,
                    "maxLength": 65535,
                    "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                  },
                  "extra": {
                    "type": "object",
                    "additionalProperties": true,
                    "nullable": true,
                    "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                    "properties": {
                      "Visibility": {
                        "type": "string",
                        "nullable": true,
                        "description": "YouTube only. Who can see the upload.",
                        "enum": [
                          "private",
                          "unlisted",
                          "public"
                        ],
                        "x-enum-varnames": [
                          "ContentItemVisibilityPrivate",
                          "ContentItemVisibilityUnlisted",
                          "ContentItemVisibilityPublic"
                        ]
                      },
                      "Short": {
                        "type": "string",
                        "nullable": true,
                        "description": "YouTube only. Whether the upload is a Short.",
                        "enum": [
                          "yes",
                          "no"
                        ],
                        "x-enum-varnames": [
                          "ContentItemShortYes",
                          "ContentItemShortNo"
                        ]
                      },
                      "Community": {
                        "type": "string",
                        "nullable": true,
                        "description": "YouTube only. Whether the upload is shared to the channel's community.",
                        "enum": [
                          "yes",
                          "no"
                        ],
                        "x-enum-varnames": [
                          "ContentItemCommunityYes",
                          "ContentItemCommunityNo"
                        ]
                      },
                      "Approved by": {
                        "type": "string",
                        "nullable": true,
                        "maxLength": 500,
                        "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                      }
                    }
                  }
                }
              },
              "createdAt": {
                "description": "Timestamp of content item creation.",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at"
                },
                "x-order": 7,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updatedAt": {
                "description": "Timestamp of last content item modification.",
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at"
                },
                "x-order": 8,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "deletedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Timestamp when the content item was soft-deleted.",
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
              "createdBy": {
                "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                "x-go-name": "CreatedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_by",
                  "json": "createdBy,omitempty"
                },
                "x-order": 10,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "mediaAssetIds": {
                "type": "array",
                "uniqueItems": true,
                "maxItems": 20,
                "x-go-type": "pq.StringArray",
                "x-go-type-import": {
                  "path": "github.com/lib/pq"
                },
                "x-go-type-skip-optional-pointer": true,
                "items": {
                  "type": "string",
                  "format": "uuid",
                  "description": "ID of a media_asset in the same organization."
                },
                "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "media_asset_ids",
                  "json": "mediaAssetIds,omitempty"
                },
                "x-order": 11
              },
              "approved": {
                "type": "boolean",
                "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                "default": false,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "approved",
                  "json": "approved"
                },
                "x-order": 12
              },
              "createdByClient": {
                "type": "string",
                "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_by_client",
                  "json": "createdByClient,omitempty"
                },
                "x-order": 13
              },
              "approvalPolicy": {
                "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "approval_policy",
                  "json": "approvalPolicy,omitempty"
                },
                "x-order": 14,
                "type": "string",
                "enum": [
                  "required",
                  "not_required",
                  "inherit"
                ],
                "x-enum-varnames": [
                  "ApprovalPolicyRequired",
                  "ApprovalPolicyNotRequired",
                  "ApprovalPolicyInherit"
                ]
              },
              "approvalRequired": {
                "type": "boolean",
                "readOnly": true,
                "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                "x-oapi-codegen-extra-tags": {
                  "db": "approval_required",
                  "json": "approvalRequired,omitempty"
                },
                "x-order": 15
              },
              "approvalPolicySource": {
                "type": "string",
                "readOnly": true,
                "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                "enum": [
                  "item",
                  "workspace",
                  "profile",
                  "organization",
                  "platform",
                  "fallback"
                ],
                "x-enum-varnames": [
                  "ApprovalPolicySourceItem",
                  "ApprovalPolicySourceWorkspace",
                  "ApprovalPolicySourceProfile",
                  "ApprovalPolicySourceOrganization",
                  "ApprovalPolicySourcePlatform",
                  "ApprovalPolicySourceFallback"
                ],
                "x-oapi-codegen-extra-tags": {
                  "db": "approval_policy_source",
                  "json": "approvalPolicySource,omitempty"
                },
                "x-order": 16
              },
              "retractedAt": {
                "type": "string",
                "format": "date-time",
                "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "retracted_at",
                  "json": "retractedAt,omitempty"
                },
                "x-order": 17
              },
              "retractedBy": {
                "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                "x-go-name": "RetractedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "retracted_by",
                  "json": "retractedBy,omitempty"
                },
                "x-order": 18,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "retractedByClient": {
                "type": "string",
                "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                "maxLength": 255,
                "x-oapi-codegen-extra-tags": {
                  "db": "retracted_by_client",
                  "json": "retractedByClient,omitempty"
                },
                "x-order": 19
              },
              "retractionReason": {
                "type": "string",
                "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                "maxLength": 500,
                "x-oapi-codegen-extra-tags": {
                  "db": "retraction_reason",
                  "json": "retractionReason,omitempty"
                },
                "x-order": 20
              }
            }
          },
          "schedule": {
            "x-go-type": "*schedulev1beta3.Schedule",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/schedule",
              "name": "schedulev1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "schedule,omitempty"
            },
            "description": "The schedule, as listSchedules answers it, its live claim in `claim` when one is held. Always present in the routines view. In the posts view, the live schedule targeting the item; left out when none does or when withheld.",
            "x-order": 2,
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
                "description": "Server-generated schedule ID.",
                "readOnly": true,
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
                "readOnly": true,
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
              "workspaceId": {
                "description": "Workspace the schedule is linked to. Omitted when the schedule is not linked to a workspace.",
                "x-oapi-codegen-extra-tags": {
                  "db": "workspace_id",
                  "json": "workspaceId,omitempty"
                },
                "x-order": 3,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "createdBy": {
                "description": "ID of the user who owns the schedule: the user whose session created it, until that user is deleted. The schedule then passes to a live admin of the organization, else to another live member; with neither left it is soft-deleted. Server-managed, never client-settable.\n",
                "readOnly": true,
                "x-go-name": "CreatedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "owner"
                },
                "x-order": 4,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
                "description": "ID of the resource the schedule acts on, of type `targetType`, in the schedule's organization. Set together with `targetType` or not at all.\n",
                "x-go-name": "TargetID",
                "x-oapi-codegen-extra-tags": {
                  "db": "target_id",
                  "json": "targetId,omitempty"
                },
                "x-order": 8,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
                    "description": "Server-generated claim ID.",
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
                    "description": "ID of the claimed resource.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "resource_id"
                    },
                    "x-order": 4,
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "claimantConnectionId": {
                    "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                    "x-go-name": "ClaimantConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "claimant_connection_id",
                      "json": "claimantConnectionId,omitempty"
                    },
                    "x-order": 5,
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "claimantUserId": {
                    "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                    "x-go-name": "ClaimantUserID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "claimant_user_id",
                      "json": "claimantUserId,omitempty"
                    },
                    "x-order": 6,
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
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
                    "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                    "x-go-name": "OutcomeEventID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "outcome_event_id",
                      "json": "outcomeEventId,omitempty"
                    },
                    "x-order": 14,
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "releasedBy": {
                    "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                    "x-go-name": "ReleasedBy",
                    "x-oapi-codegen-extra-tags": {
                      "db": "released_by",
                      "json": "releasedBy,omitempty"
                    },
                    "x-order": 15,
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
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
                "description": "ID of the user who paused the schedule. Omitted when the schedule is not paused, or when that user was later purged. Server-managed.",
                "readOnly": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "paused_by",
                  "json": "pausedBy,omitempty"
                },
                "x-order": 23,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
                "description": "ID of the event that records the most recent attempt (the `outcomeEventId` its claim release reported; see the event construct), so the run's detail is one read away. Omitted when the release reported none, or when that event was later deleted. Server-managed.\n",
                "x-go-name": "LastOutcomeEventID",
                "x-oapi-codegen-extra-tags": {
                  "db": "last_outcome_event_id",
                  "json": "lastOutcomeEventId,omitempty"
                },
                "x-order": 33,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
          "claim": {
            "x-go-type": "*claimv1beta3.Claim",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/claim",
              "name": "claimv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "claim,omitempty"
            },
            "description": "Posts view only: the content item's own live claim (`resourceType` `content_item`), left out when none is held or when withheld.",
            "x-order": 3,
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
                "description": "Server-generated claim ID.",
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
                "description": "ID of the claimed resource.",
                "x-oapi-codegen-extra-tags": {
                  "db": "resource_id"
                },
                "x-order": 4,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "claimantConnectionId": {
                "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                "x-go-name": "ClaimantConnectionID",
                "x-oapi-codegen-extra-tags": {
                  "db": "claimant_connection_id",
                  "json": "claimantConnectionId,omitempty"
                },
                "x-order": 5,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "claimantUserId": {
                "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                "x-go-name": "ClaimantUserID",
                "x-oapi-codegen-extra-tags": {
                  "db": "claimant_user_id",
                  "json": "claimantUserId,omitempty"
                },
                "x-order": 6,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
                "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                "x-go-name": "OutcomeEventID",
                "x-oapi-codegen-extra-tags": {
                  "db": "outcome_event_id",
                  "json": "outcomeEventId,omitempty"
                },
                "x-order": 14,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "releasedBy": {
                "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                "x-go-name": "ReleasedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "released_by",
                  "json": "releasedBy,omitempty"
                },
                "x-order": 15,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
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
          }
        }
      },
      "BlowhornDesktopActivityPage": {
        "type": "object",
        "description": "One cursor page of activity rows.",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "view",
          "revision",
          "rows",
          "withheld",
          "nextCursor"
        ],
        "properties": {
          "organizationId": {
            "description": "The organization the page describes, the session organization the call resolved to.",
            "x-go-name": "OrganizationID",
            "x-order": 1,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "view": {
            "type": "string",
            "description": "The activity view, `posts` (content items) or `routines` (schedules).",
            "enum": [
              "posts",
              "routines"
            ],
            "x-enum-varnames": [
              "BlowhornDesktopViewPosts",
              "BlowhornDesktopViewRoutines"
            ],
            "x-order": 2
          },
          "revision": {
            "x-order": 3,
            "type": "string",
            "description": "Opaque revision token of the session organization's desktop data. It changes whenever data the shell or the activity read serves changes. Clients compare tokens for equality only and never parse or order them; two different tokens say only that something changed.",
            "minLength": 1,
            "maxLength": 128,
            "pattern": "^[A-Za-z0-9._~-]+$"
          },
          "rows": {
            "type": "array",
            "description": "The rows of this page, in the view's order.",
            "maxItems": 500,
            "items": {
              "type": "object",
              "description": "One activity row. In the posts view: `contentItem`, its `schedule` when a live schedule targets it, and its own live `claim` when one is held. In the routines view: `schedule` only, its live claim in `schedule.claim`.",
              "additionalProperties": false,
              "properties": {
                "contentItem": {
                  "description": "The content item, as listContentItems answers it. Posts view only, always present there.",
                  "x-go-type": "*content_itemv1beta3.ContentItem",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/content_item",
                    "name": "content_itemv1beta3"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "contentItem,omitempty"
                  },
                  "x-order": 1,
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Content Item Schema",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "profile",
                    "rowNumber",
                    "fingerprint",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "description": "Server-generated content item ID.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
                      },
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
                    "profile": {
                      "type": "string",
                      "description": "ID of the owning profile, a profile of the organization. Items stored before writes were checked may carry another subject, which the posting client reads as a profile name.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "profile"
                      },
                      "x-order": 3
                    },
                    "rowNumber": {
                      "type": "integer",
                      "description": "Row number of the content item, unique across the live content items of the organization.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "db": "row_number"
                      },
                      "x-order": 4
                    },
                    "fingerprint": {
                      "type": "string",
                      "description": "Hex digest over the canonical content values (`data`, `profile`, `rowNumber` and, when set, `mediaAssetIds`), typed so null, empty string, zero and false differ. An item without `mediaAssetIds` hashes exactly as it did before the field existed. Every write that changes one of them changes it, a result write-back and a retraction included. Server-computed; used for conditional updates.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "fingerprint"
                      },
                      "x-order": 5
                    },
                    "data": {
                      "description": "The content values (`ContentItemData`): what the item posts, whether it is marked ready (`approved`), and once posted `date_promoted` and `promotion_link`. Also carries the server-owned `Approved?` mirror of the typed `approved`, and any key a writer kept outside the typed set.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "data"
                      },
                      "x-order": 6,
                      "type": "object",
                      "additionalProperties": true,
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "The platform an item posts to: the platforms the posting client\npublishes to, each spelled once in canonical lower case. Bluesky is\n`bluesky` only. `twitter` is read as `x`; new writers use `x`.\n`layer5` and `meshery` name blog platforms the posting run does not\npublish to: such an item stays queued and is refused at posting time.\nThe enum lists only these canonical values, which generated clients\nand the hosted MCP server send. Matching is case-insensitive: on\ncreate, replace and merge the server accepts a listed platform in\nany case, and `bsky`, and stores the canonical value (lowercased,\n`bsky` as `bluesky`); a stored value is answered in that form. An\nunknown platform is refused with 400.\n",
                          "enum": [
                            "linkedin",
                            "x",
                            "twitter",
                            "reddit",
                            "hn",
                            "slack",
                            "bluesky",
                            "github",
                            "youtube",
                            "layer5",
                            "meshery"
                          ],
                          "x-enum-varnames": [
                            "ContentItemPlatformLinkedin",
                            "ContentItemPlatformX",
                            "ContentItemPlatformTwitter",
                            "ContentItemPlatformReddit",
                            "ContentItemPlatformHn",
                            "ContentItemPlatformSlack",
                            "ContentItemPlatformBluesky",
                            "ContentItemPlatformGithub",
                            "ContentItemPlatformYoutube",
                            "ContentItemPlatformLayer5",
                            "ContentItemPlatformMeshery"
                          ]
                        },
                        "approved": {
                          "type": "boolean",
                          "nullable": true,
                          "description": "Marked ready: the first posting gate. `true` lets the posting\nclient post the item once no hold is open (the typed `approved`\nof the item is true); absent, `null` or `false` keeps it a draft\nthat never posts. Only a boolean is accepted: a text value such\nas \"no\" would read as ready to an older posting client.\n"
                        },
                        "promote_on": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The earliest time the item may post, an RFC 3339 time with a\nzone offset or `Z` (for example `2026-12-06T15:00:00Z`). Absent\nor `null`, the item posts at the next posting run once both\ngates are open.\n"
                        },
                        "message_text": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The text to post: the post body on LinkedIn, X, Bluesky, Reddit\n(a text post) and Slack, the comment text when `comment_on` is\nset, the description of a YouTube upload, and the text of a\nHacker News text submission.\n"
                        },
                        "title": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 300,
                          "description": "The title of a Hacker News submission, a Reddit post or a\nYouTube upload. Unused on the other platforms.\n"
                        },
                        "destination": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "Where the post goes: `r/<name>` on Reddit; a channel (`#name`),\na person (`@name`) or a Slack link on Slack; the link a Hacker\nNews submission points at; on LinkedIn, the name of one of the\nprofile's configured Group or Page destinations. Absent, the\nitem posts to the profile's own feed.\n"
                        },
                        "encoded_post": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 40000,
                          "description": "The pre-encoded form of a LinkedIn feed post, when the item\ncarries one; the posting client passes it with `message_text`.\nUnused on the other platforms.\n"
                        },
                        "image_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the image to attach on X or LinkedIn,\nfetched without credentials when the item posts.\n"
                        },
                        "video_url": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "An http or https link to the video to attach on X or LinkedIn,\nor to upload to YouTube, fetched without credentials.\n"
                        },
                        "gdrive_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A shared Google Drive link to the image, used when `image_url`\nis empty; the posting client turns it into a direct download\nlink and fetches it without credentials.\n"
                        },
                        "amplify": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "description": "The post to amplify instead of writing a new one: a link to an\nX or LinkedIn post to repost (with `message_text` as the\nrepost's own words when set), or the GitHub issue or pull\nrequest to react to. A profile never amplifies its own post.\n"
                        },
                        "comment_on": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 2048,
                          "pattern": "^(https?://\\S+)?$",
                          "description": "A link to the post to comment on with `message_text`, on\nLinkedIn, X, Reddit, Hacker News or YouTube.\n"
                        },
                        "date_promoted": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: when the item was\nposted, as `YYYY-MM-DD HH:MM:SS` in the posting computer's time\nzone, `<profile>: <time>` entries joined by `; ` for an item\naddressed to every profile, or `clicked, outcome not read\n<time>` when a submission's outcome could not be read. Set means\nposted: the item is not posted again. An AI app may send it only\nas stored.\n"
                        },
                        "promotion_link": {
                          "type": "string",
                          "nullable": true,
                          "maxLength": 65535,
                          "description": "Result key, written by the posting client: the link of the\npublished post, or `<profile>: <link>` entries joined by `; ` for\nan item addressed to every profile. An AI app may send it only\nas stored.\n"
                        },
                        "extra": {
                          "type": "object",
                          "additionalProperties": true,
                          "nullable": true,
                          "description": "Values beside the posting columns: the YouTube settings, the record\nof who marked the item ready, and any key a writer keeps for itself\n(kept as given). In a merge (`updateContentItemFields`) it is merged\none level down, and a key sent as `null` is removed.\n",
                          "properties": {
                            "Visibility": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Who can see the upload.",
                              "enum": [
                                "private",
                                "unlisted",
                                "public"
                              ],
                              "x-enum-varnames": [
                                "ContentItemVisibilityPrivate",
                                "ContentItemVisibilityUnlisted",
                                "ContentItemVisibilityPublic"
                              ]
                            },
                            "Short": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is a Short.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemShortYes",
                                "ContentItemShortNo"
                              ]
                            },
                            "Community": {
                              "type": "string",
                              "nullable": true,
                              "description": "YouTube only. Whether the upload is shared to the channel's community.",
                              "enum": [
                                "yes",
                                "no"
                              ],
                              "x-enum-varnames": [
                                "ContentItemCommunityYes",
                                "ContentItemCommunityNo"
                              ]
                            },
                            "Approved by": {
                              "type": "string",
                              "nullable": true,
                              "maxLength": 500,
                              "description": "Record key: who marked the item ready and when, as\n`<who> at <time>`, written when a person marks it ready in the\napp. Display only; it approves nothing. An AI app may send it\nonly as stored.\n"
                            }
                          }
                        }
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp of content item creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 7,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last content item modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the content item was soft-deleted.",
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
                    "createdBy": {
                      "description": "ID of the user whose session created the content item. Derived from the authenticated session, never client-settable, and never changed by an update. Omitted on content items created before it was recorded, and when that user was later purged.\n",
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by",
                        "json": "createdBy,omitempty"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "mediaAssetIds": {
                      "type": "array",
                      "uniqueItems": true,
                      "maxItems": 20,
                      "x-go-type": "pq.StringArray",
                      "x-go-type-import": {
                        "path": "github.com/lib/pq"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "string",
                        "format": "uuid",
                        "description": "ID of a media_asset in the same organization."
                      },
                      "description": "The media assets the item posts, in posting order. Ids only, never URLs. Omitted when the item posts no file. Every id a write adds must name a live `ready` media asset of the session organization, else the write answers 400 (ids the item already listed are not rechecked): an approver then reviews media whose bytes are final, because a `ready` asset's bytes never change.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "media_asset_ids",
                        "json": "mediaAssetIds,omitempty"
                      },
                      "x-order": 11
                    },
                    "approved": {
                      "type": "boolean",
                      "description": "Whether the item is approved to run. Server-set and read-only: it is not in ContentItemPayload. At insert the server sets it from the effective approval, which is resolved at insert, again at each content edit, and again when `approvalPolicy` changes: `false` with a pending `content_item_approval` request when `approvalRequired` is true, and `true` with no request when it is false. Afterwards `approveRequest` in the request construct sets it to true, and so does the one-time backfill of a row written before this field shipped (see below); that operation needs the Decide Content Item Approvals key and is never an AI app tool. A content edit that resolves to required sets it back to false. Any content edit that leaves it unapproved supersedes an open request with a fresh pending one, so after the edit an unapproved item has an open request (see updateContentItem). A change to `approvalPolicy` whose resolved result is required does the same to an approved item, and `retractContentItem` sets it to false and opens a request whatever the policy. The client that runs the queue reads this field: it posts an item only when this is true and `data.approved` is true (the two gates). For one release after this field ships, servers mirror it into the free-form `Approved?` column in `data` for older readers, and backfill `approved` once from that column for rows written before the field shipped, so every row carries a value. A client-sent `Approved?` never approves an item. New readers read this field only. See docs/content-item-contract.md.\n",
                      "default": false,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "approved",
                        "json": "approved"
                      },
                      "x-order": 12
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that created the item. Provenance only: it takes no part in any rule, the daily creation limit and the approval hold included. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on an item a person created.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 13
                    },
                    "approvalPolicy": {
                      "description": "The item's own approval policy. Absent means inherit. An explicit `required` or `not_required` wins over every higher-level setting; `inherit` or absent inherits from higher-level settings (platform, workspace, profile). Interim: until the upstream policies exist, `inherit` or absent resolves by the organization's plan: to `required` when the plan has publish approval and the writer lacks Decide Content Item Approvals (narrowed by the token's scopes), and to `not_required` otherwise. Only a person with Decide Content Item Approvals may write a value that changes the stored one; an AI app never can. Changing it alone re-resolves the approval. A change whose result is required (`required`, or `inherit` or absent when the interim rule resolves it to required) resets an approved item and opens its request. A change whose result is not required never changes `approved`, and any change leaves an unapproved item with an open request, whatever the result (see updateContentItem). Stored in the nullable `approval_policy` column; null means inherit, and a written `inherit` is stored as null, so reads return it absent.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy",
                        "json": "approvalPolicy,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "enum": [
                        "required",
                        "not_required",
                        "inherit"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicyRequired",
                        "ApprovalPolicyNotRequired",
                        "ApprovalPolicyInherit"
                      ]
                    },
                    "approvalRequired": {
                      "type": "boolean",
                      "readOnly": true,
                      "description": "Server-computed and read-only: whether the item needs a person's approval, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem) from its `approvalPolicy` and the higher-level settings. Stored in the `approval_required` column. Never in a payload. A change to `approvalPolicy` alone re-resolves it; a higher-level setting alone does not, and the next content edit resolves it again. Interim: until the upstream policies exist, an absent or `inherit` policy resolves with approval source `fallback`, to `true` when the organization's plan has publish approval and the writer lacks Decide Content Item Approvals, and to `false` otherwise. Absent on items inserted before this field shipped.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_required",
                        "json": "approvalRequired,omitempty"
                      },
                      "x-order": 15
                    },
                    "approvalPolicySource": {
                      "type": "string",
                      "readOnly": true,
                      "description": "Server-computed and read-only: the level that decided `approvalRequired`, resolved at insert, again at each content edit, and again when `approvalPolicy` changes (see updateContentItem), stored in the `approval_policy_source` column. `item` when the item's own `approvalPolicy` was explicit; `fallback` when no level set a value and the fallback rule decided. The other levels name the higher level that set the value: `workspace`, `profile`, `organization` and `platform`, listed in their planned order. Interim: until the upstream policies exist, only `item` and `fallback` are active (an absent or `inherit` policy resolves to `fallback`). The other four levels become active as that hierarchy lands. Never in a payload. Absent on items inserted before this field shipped.\n",
                      "enum": [
                        "item",
                        "workspace",
                        "profile",
                        "organization",
                        "platform",
                        "fallback"
                      ],
                      "x-enum-varnames": [
                        "ApprovalPolicySourceItem",
                        "ApprovalPolicySourceWorkspace",
                        "ApprovalPolicySourceProfile",
                        "ApprovalPolicySourceOrganization",
                        "ApprovalPolicySourcePlatform",
                        "ApprovalPolicySourceFallback"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "approval_policy_source",
                        "json": "approvalPolicySource,omitempty"
                      },
                      "x-order": 16
                    },
                    "retractedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the item was last retracted (`retractContentItem`). Server-set, never in a payload, and kept after the retraction is undone, so it is a record, not the item's state: whether the item is held is `approved`, and whether it is ready is `data.approved`. Omitted on an item never retracted.\n",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_at",
                        "json": "retractedAt,omitempty"
                      },
                      "x-order": 17
                    },
                    "retractedBy": {
                      "description": "ID of the user whose session last retracted the item. Server-set, never in a payload. Omitted on an item never retracted.\n",
                      "x-go-name": "RetractedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by",
                        "json": "retractedBy,omitempty"
                      },
                      "x-order": 18,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "retractedByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the AI app that last retracted the item, from the access token. Server-set, never in a payload. Empty or omitted when a person retracted it, or when it was never retracted.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retracted_by_client",
                        "json": "retractedByClient,omitempty"
                      },
                      "x-order": 19
                    },
                    "retractionReason": {
                      "type": "string",
                      "description": "The `reason` sent with the last retraction, shown to the person who decides the item's request. Server-set from that call, never in a content payload. Omitted when none was sent.\n",
                      "maxLength": 500,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retraction_reason",
                        "json": "retractionReason,omitempty"
                      },
                      "x-order": 20
                    }
                  }
                },
                "schedule": {
                  "x-go-type": "*schedulev1beta3.Schedule",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/schedule",
                    "name": "schedulev1beta3"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "schedule,omitempty"
                  },
                  "description": "The schedule, as listSchedules answers it, its live claim in `claim` when one is held. Always present in the routines view. In the posts view, the live schedule targeting the item; left out when none does or when withheld.",
                  "x-order": 2,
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
                      "description": "Server-generated schedule ID.",
                      "readOnly": true,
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
                      "readOnly": true,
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
                    "workspaceId": {
                      "description": "Workspace the schedule is linked to. Omitted when the schedule is not linked to a workspace.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdBy": {
                      "description": "ID of the user who owns the schedule: the user whose session created it, until that user is deleted. The schedule then passes to a live admin of the organization, else to another live member; with neither left it is soft-deleted. Server-managed, never client-settable.\n",
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                      "description": "ID of the resource the schedule acts on, of type `targetType`, in the schedule's organization. Set together with `targetType` or not at all.\n",
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                          "description": "Server-generated claim ID.",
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
                          "description": "ID of the claimed resource.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "claimantConnectionId": {
                          "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "claimantUserId": {
                          "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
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
                          "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "releasedBy": {
                          "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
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
                      "description": "ID of the user who paused the schedule. Omitted when the schedule is not paused, or when that user was later purged. Server-managed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                      "description": "ID of the event that records the most recent attempt (the `outcomeEventId` its claim release reported; see the event construct), so the run's detail is one read away. Omitted when the release reported none, or when that event was later deleted. Server-managed.\n",
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                "claim": {
                  "x-go-type": "*claimv1beta3.Claim",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/claim",
                    "name": "claimv1beta3"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "claim,omitempty"
                  },
                  "description": "Posts view only: the content item's own live claim (`resourceType` `content_item`), left out when none is held or when withheld.",
                  "x-order": 3,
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
                      "description": "Server-generated claim ID.",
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
                      "description": "ID of the claimed resource.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "resource_id"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "claimantConnectionId": {
                      "description": "ID of the connection that holds the claim (`connections.id`): the claiming user's own live connection in the organization, for example the connection a desktop client registered for its machine. Always set when the claim is taken; omitted only on a history row whose connection was later purged.\n",
                      "x-go-name": "ClaimantConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "claimant_connection_id",
                        "json": "claimantConnectionId,omitempty"
                      },
                      "x-order": 5,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "claimantUserId": {
                      "description": "ID of the user whose session took the claim. Derived from the authenticated session, never client-settable. Omitted only on a history row whose user was later purged.\n",
                      "x-go-name": "ClaimantUserID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "claimant_user_id",
                        "json": "claimantUserId,omitempty"
                      },
                      "x-order": 6,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                      "description": "ID of the event that records the run behind the outcome (see the event construct). Omitted when none was reported, or when that event was later deleted.\n",
                      "x-go-name": "OutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "outcome_event_id",
                        "json": "outcomeEventId,omitempty"
                      },
                      "x-order": 14,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "releasedBy": {
                      "description": "ID of the user who released the claim. Equal to `claimantUserId` when the holder released it; another member's ID when an authorized member released someone else's hold. Derived from the session; omitted while the claim is not released.\n",
                      "x-go-name": "ReleasedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "released_by",
                        "json": "releasedBy,omitempty"
                      },
                      "x-order": 15,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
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
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 4
          },
          "withheld": {
            "type": "array",
            "description": "The embedded parts left out of every row of this page because the caller may not read them, by name. Empty when nothing was left out, and always empty in the routines view.",
            "maxItems": 2,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "description": "An embedded part of a posts row that can be withheld: `schedule` (without View Schedules) or `claim` (without View Claims).",
              "enum": [
                "schedule",
                "claim"
              ],
              "x-enum-varnames": [
                "BlowhornDesktopActivityPartSchedule",
                "BlowhornDesktopActivityPartClaim"
              ]
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 5
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Send it back as `cursor`, with the same `view`, for the next page; null on the last page.",
            "x-order": 6
          }
        }
      }
    }
  }
};

export default BlowhornDesktopSchema;
