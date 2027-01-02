/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const MentionAliasSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "MentionAlias",
    "description": "OpenAPI schema for mention aliases: an organization's memory of who's who\nacross platforms. A message tags an entity as `@entity`; one message goes\nto several platforms, and each names the same entity its own way. A\nmention alias records one confirmed answer, the entity's form on one\nplatform, so the next message that tags the entity starts from it.\n\nUniqueness: an organization keeps at most one alias per (`entity`,\n`platform`), with `entity` compared ignoring case. Writing aliases\n(`upsertMentionAliases`) creates the alias for a new key and replaces the\n`handle` of an existing one; it never adds a second alias for a key.\n\nOrganization scope: every operation acts only in the organization the\nsession resolved to (X-Current-Orgid, then the user's selected\norganization), and only when the caller is a live member of it. No\noperation takes an organization in its path or body.\n\nAuthorization: aliases describe how the organization's content items tag\npeople, so they reuse the content item keys (Catalog Management / Content\nItems) in that organization: View Content Items for the read, Edit\nContent Item for the write and Delete Content Item for the delete. A\ncaller without the key receives a 403 before any row is read. Past that\ncheck, an id that does not name a mention alias of the organization and\na caller who is not a live member of it receive the same 404, so the\nexistence of another organization's aliases is never disclosed.\n",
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
      "name": "mentionAliases",
      "description": "Operations related to mention aliases."
    }
  ],
  "paths": {
    "/api/mention-aliases": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mentionAliases"
        ],
        "summary": "List mention aliases",
        "operationId": "getMentionAliases",
        "x-mcp": {
          "expose": true,
          "title": "Look up how people are tagged on each platform",
          "scope": "content:read",
          "description": "Read-only. Returns a page of the organization's mention aliases: for an entity a post tags as `@entity`, the `handle` a member confirmed for it on one `platform` (`linkedin`, `x`, `bluesky`, `reddit` or `slack`). Before writing a post that tags people or companies, pass every tagged entity as `entity` (repeatable, compared ignoring case) and use each returned handle on its platform; an entity with no alias on a platform returns nothing for it, so ask the person for that handle rather than guessing. `platform` (repeatable) narrows the page; `search` matches `entity` or `handle`. Ordered by `entity`, then `platform`, unless `order` names `entity`, `platform`, `createdAt` or `updatedAt`. When the caller named no organization and several qualify, the call answers 409 with `choices`: repeat it with one `choices[].id` as the `organizationId` argument. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Returns a paginated list of the mention aliases of the organization\nof the authenticated session. `entity` (repeatable) returns only the\naliases of those entities, each compared ignoring case, so the\naliases for every tag in one message come back in one read; an entity\nwith no alias contributes nothing. `platform` (repeatable) returns\nonly the aliases on those platforms. `search` matches `entity` or\n`handle` containing the term, ignoring case. `order` sorts by\n`entity`, `platform`, `createdAt` or `updatedAt` (`asc` or `desc`);\nthe default is `entity asc`, then `platform asc`. An organization\nwith no matching alias returns an empty page.\n",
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
            "name": "entity",
            "in": "query",
            "required": false,
            "description": "Return only the aliases of these entities (repeatable), each compared ignoring case.",
            "schema": {
              "type": "array",
              "maxItems": 100,
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100
              }
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Return only the aliases on these platforms (repeatable).",
            "schema": {
              "type": "array",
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
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Mention alias page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of mention aliases.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "mentionAliases"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0
                    },
                    "mentionAliases": {
                      "type": "array",
                      "items": {
                        "x-go-type": "MentionAlias",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Mention Alias Schema",
                        "description": "Server-returned mention alias: how one tagged entity (a person, company,\npage or community, written `@entity` in a message) is named on one\nplatform, as a member of the organization confirmed it. An organization\nkeeps at most one alias per (entity, platform), with `entity` compared\nignoring case, so a confirmed answer is remembered across every later\nmessage that tags the same entity. Writing the same key again replaces the\nalias rather than adding a second one. Aliases belong to the organization\nof the authenticated session; any member holding the content item keys\nmay read and change them.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "entity",
                          "platform",
                          "handle",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Server-generated mention alias ID.",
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
                          "entity": {
                            "type": "string",
                            "description": "The tag as written after `@`, without the `@` (`kate`). Compared ignoring case: `Kate` and `kate` are the same entity, and the alias keeps the casing of the write that last stored it. The pattern is the tag grammar a message is read with: letters, digits, `_`, `.` and `-`, starting and ending with a letter, digit or `_`.\n",
                            "minLength": 1,
                            "maxLength": 100,
                            "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$",
                            "x-oapi-codegen-extra-tags": {
                              "db": "entity"
                            },
                            "x-order": 3
                          },
                          "platform": {
                            "x-go-type": "platformv1beta3.Platform",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/platform",
                              "name": "platformv1beta3"
                            },
                            "description": "The platform this alias names the entity on.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 4,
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
                          "handle": {
                            "type": "string",
                            "description": "The entity's form on `platform`, stored as confirmed: `@kate_ops` on X, `@kate.example.org` on Bluesky, `u/kate` or `r/kate` on Reddit, a member ID such as `U012AB3CD` on Slack, or a plain-text name on LinkedIn. An empty string is a confirmed answer, not a missing one: it means the entity is sent as its name in plain text on that platform. The server checks length and surrounding whitespace only; whether a value is a valid handle on its platform is the client's check.\n",
                            "minLength": 0,
                            "maxLength": 200,
                            "pattern": "^(\\S(.*\\S)?)?$",
                            "x-oapi-codegen-extra-tags": {
                              "db": "handle"
                            },
                            "x-order": 5
                          },
                          "confirmedBy": {
                            "description": "ID of the user whose session last wrote the alias. Derived from the authenticated session on every write, never client-settable. Omitted when that user was later purged.\n",
                            "x-go-name": "ConfirmedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "confirmed_by",
                              "json": "confirmedBy,omitempty"
                            },
                            "x-order": 6,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp the alias was first confirmed.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 7,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp the alias was last confirmed. Every write of the alias's key advances it, including one that stores the same handle again.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      },
                      "description": "Mention aliases included on this page of results."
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
      },
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mentionAliases"
        ],
        "summary": "Write mention aliases",
        "operationId": "upsertMentionAliases",
        "description": "Writes the confirmed aliases in `mentionAliases`, keyed by (`entity`,\n`platform`) with `entity` compared ignoring case. A new key creates\nthe alias; an existing key replaces its `handle` and `entity` casing,\nsets `confirmedBy` to the caller and advances `updatedAt`, even when\nthe handle is unchanged. `id`, `organizationId` and `createdAt` of an\nexisting alias never change. The write is all or nothing in one\ntransaction: a body that fails validation, or that names the same key\ntwice, is refused with a 400 and stores nothing. Answers 200 with the\nstored aliases, one per entry and in the order of the request.\n",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "The confirmed aliases to write in one all-or-nothing request.",
                "required": [
                  "mentionAliases"
                ],
                "properties": {
                  "mentionAliases": {
                    "type": "array",
                    "description": "Aliases to write, at most one per (`entity`, `platform`) key with `entity` compared ignoring case. A key named twice refuses the whole request with 400.\n",
                    "minItems": 1,
                    "maxItems": 250,
                    "items": {
                      "x-go-type": "MentionAliasPayload",
                      "type": "object",
                      "description": "One confirmed alias to write. Contains only client-settable fields: the alias is keyed by (`entity`, `platform`), so there is no `id`; the owning `organizationId` comes from the session; `confirmedBy` is the caller; and the timestamps are server-generated.\n",
                      "required": [
                        "entity",
                        "platform",
                        "handle"
                      ],
                      "properties": {
                        "entity": {
                          "type": "string",
                          "description": "The tag as written after `@`, without the `@`. Compared ignoring case; the stored alias keeps this casing.\n",
                          "minLength": 1,
                          "maxLength": 100,
                          "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$"
                        },
                        "platform": {
                          "x-go-type": "platformv1beta3.Platform",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/platform",
                            "name": "platformv1beta3"
                          },
                          "description": "The platform this alias names the entity on.",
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
                        "handle": {
                          "type": "string",
                          "description": "The entity's form on `platform`. Required, because the write replaces the stored handle: an empty string is the confirmed answer \"send the name as plain text\", never \"keep what is stored\".\n",
                          "minLength": 0,
                          "maxLength": 200,
                          "pattern": "^(\\S(.*\\S)?)?$"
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
            "description": "The stored mention aliases, one per request entry, in request order",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Mention Alias Schema",
                    "description": "Server-returned mention alias: how one tagged entity (a person, company,\npage or community, written `@entity` in a message) is named on one\nplatform, as a member of the organization confirmed it. An organization\nkeeps at most one alias per (entity, platform), with `entity` compared\nignoring case, so a confirmed answer is remembered across every later\nmessage that tags the same entity. Writing the same key again replaces the\nalias rather than adding a second one. Aliases belong to the organization\nof the authenticated session; any member holding the content item keys\nmay read and change them.\n",
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "id",
                      "organizationId",
                      "entity",
                      "platform",
                      "handle",
                      "createdAt",
                      "updatedAt"
                    ],
                    "properties": {
                      "id": {
                        "description": "Server-generated mention alias ID.",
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
                      "entity": {
                        "type": "string",
                        "description": "The tag as written after `@`, without the `@` (`kate`). Compared ignoring case: `Kate` and `kate` are the same entity, and the alias keeps the casing of the write that last stored it. The pattern is the tag grammar a message is read with: letters, digits, `_`, `.` and `-`, starting and ending with a letter, digit or `_`.\n",
                        "minLength": 1,
                        "maxLength": 100,
                        "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$",
                        "x-oapi-codegen-extra-tags": {
                          "db": "entity"
                        },
                        "x-order": 3
                      },
                      "platform": {
                        "x-go-type": "platformv1beta3.Platform",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/platform",
                          "name": "platformv1beta3"
                        },
                        "description": "The platform this alias names the entity on.",
                        "x-oapi-codegen-extra-tags": {
                          "db": "platform"
                        },
                        "x-order": 4,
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
                      "handle": {
                        "type": "string",
                        "description": "The entity's form on `platform`, stored as confirmed: `@kate_ops` on X, `@kate.example.org` on Bluesky, `u/kate` or `r/kate` on Reddit, a member ID such as `U012AB3CD` on Slack, or a plain-text name on LinkedIn. An empty string is a confirmed answer, not a missing one: it means the entity is sent as its name in plain text on that platform. The server checks length and surrounding whitespace only; whether a value is a valid handle on its platform is the client's check.\n",
                        "minLength": 0,
                        "maxLength": 200,
                        "pattern": "^(\\S(.*\\S)?)?$",
                        "x-oapi-codegen-extra-tags": {
                          "db": "handle"
                        },
                        "x-order": 5
                      },
                      "confirmedBy": {
                        "description": "ID of the user whose session last wrote the alias. Derived from the authenticated session on every write, never client-settable. Omitted when that user was later purged.\n",
                        "x-go-name": "ConfirmedBy",
                        "x-oapi-codegen-extra-tags": {
                          "db": "confirmed_by",
                          "json": "confirmedBy,omitempty"
                        },
                        "x-order": 6,
                        "type": "string",
                        "format": "uuid",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "createdAt": {
                        "description": "Timestamp the alias was first confirmed.",
                        "x-oapi-codegen-extra-tags": {
                          "db": "created_at"
                        },
                        "x-order": 7,
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "updatedAt": {
                        "description": "Timestamp the alias was last confirmed. Every write of the alias's key advances it, including one that stores the same handle again.\n",
                        "x-oapi-codegen-extra-tags": {
                          "db": "updated_at"
                        },
                        "x-order": 8,
                        "type": "string",
                        "format": "date-time",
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
    "/api/mention-aliases/{mentionAliasId}": {
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "mentionAliases"
        ],
        "summary": "Delete a mention alias",
        "operationId": "deleteMentionAlias",
        "description": "Removes the mention alias, so the next message that tags its entity\non its platform starts without a confirmed answer. The row is\nremoved, not soft-deleted, and its key can be written again. An id\nthat does not name a mention alias of the session organization is a\n404, the same answer whether it never existed or belongs to another\norganization.\n",
        "parameters": [
          {
            "name": "mentionAliasId",
            "in": "path",
            "description": "Mention alias ID",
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
            "description": "Mention alias deleted"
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
      "entity": {
        "name": "entity",
        "in": "query",
        "required": false,
        "description": "Return only the aliases of these entities (repeatable), each compared ignoring case.",
        "schema": {
          "type": "array",
          "maxItems": 100,
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        }
      },
      "platform": {
        "name": "platform",
        "in": "query",
        "required": false,
        "description": "Return only the aliases on these platforms (repeatable).",
        "schema": {
          "type": "array",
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
        }
      },
      "mentionAliasId": {
        "name": "mentionAliasId",
        "in": "path",
        "description": "Mention alias ID",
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
    "schemas": {
      "MentionAlias": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Mention Alias Schema",
        "description": "Server-returned mention alias: how one tagged entity (a person, company,\npage or community, written `@entity` in a message) is named on one\nplatform, as a member of the organization confirmed it. An organization\nkeeps at most one alias per (entity, platform), with `entity` compared\nignoring case, so a confirmed answer is remembered across every later\nmessage that tags the same entity. Writing the same key again replaces the\nalias rather than adding a second one. Aliases belong to the organization\nof the authenticated session; any member holding the content item keys\nmay read and change them.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "entity",
          "platform",
          "handle",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "description": "Server-generated mention alias ID.",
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
          "entity": {
            "type": "string",
            "description": "The tag as written after `@`, without the `@` (`kate`). Compared ignoring case: `Kate` and `kate` are the same entity, and the alias keeps the casing of the write that last stored it. The pattern is the tag grammar a message is read with: letters, digits, `_`, `.` and `-`, starting and ending with a letter, digit or `_`.\n",
            "minLength": 1,
            "maxLength": 100,
            "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$",
            "x-oapi-codegen-extra-tags": {
              "db": "entity"
            },
            "x-order": 3
          },
          "platform": {
            "x-go-type": "platformv1beta3.Platform",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/platform",
              "name": "platformv1beta3"
            },
            "description": "The platform this alias names the entity on.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 4,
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
          "handle": {
            "type": "string",
            "description": "The entity's form on `platform`, stored as confirmed: `@kate_ops` on X, `@kate.example.org` on Bluesky, `u/kate` or `r/kate` on Reddit, a member ID such as `U012AB3CD` on Slack, or a plain-text name on LinkedIn. An empty string is a confirmed answer, not a missing one: it means the entity is sent as its name in plain text on that platform. The server checks length and surrounding whitespace only; whether a value is a valid handle on its platform is the client's check.\n",
            "minLength": 0,
            "maxLength": 200,
            "pattern": "^(\\S(.*\\S)?)?$",
            "x-oapi-codegen-extra-tags": {
              "db": "handle"
            },
            "x-order": 5
          },
          "confirmedBy": {
            "description": "ID of the user whose session last wrote the alias. Derived from the authenticated session on every write, never client-settable. Omitted when that user was later purged.\n",
            "x-go-name": "ConfirmedBy",
            "x-oapi-codegen-extra-tags": {
              "db": "confirmed_by",
              "json": "confirmedBy,omitempty"
            },
            "x-order": 6,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp the alias was first confirmed.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 7,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp the alias was last confirmed. Every write of the alias's key advances it, including one that stores the same handle again.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 8,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "MentionAliasPage": {
        "type": "object",
        "description": "Paginated collection of mention aliases.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "mentionAliases"
        ],
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page.",
            "minimum": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "mentionAliases": {
            "type": "array",
            "items": {
              "x-go-type": "MentionAlias",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Mention Alias Schema",
              "description": "Server-returned mention alias: how one tagged entity (a person, company,\npage or community, written `@entity` in a message) is named on one\nplatform, as a member of the organization confirmed it. An organization\nkeeps at most one alias per (entity, platform), with `entity` compared\nignoring case, so a confirmed answer is remembered across every later\nmessage that tags the same entity. Writing the same key again replaces the\nalias rather than adding a second one. Aliases belong to the organization\nof the authenticated session; any member holding the content item keys\nmay read and change them.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "entity",
                "platform",
                "handle",
                "createdAt",
                "updatedAt"
              ],
              "properties": {
                "id": {
                  "description": "Server-generated mention alias ID.",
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
                "entity": {
                  "type": "string",
                  "description": "The tag as written after `@`, without the `@` (`kate`). Compared ignoring case: `Kate` and `kate` are the same entity, and the alias keeps the casing of the write that last stored it. The pattern is the tag grammar a message is read with: letters, digits, `_`, `.` and `-`, starting and ending with a letter, digit or `_`.\n",
                  "minLength": 1,
                  "maxLength": 100,
                  "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$",
                  "x-oapi-codegen-extra-tags": {
                    "db": "entity"
                  },
                  "x-order": 3
                },
                "platform": {
                  "x-go-type": "platformv1beta3.Platform",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/platform",
                    "name": "platformv1beta3"
                  },
                  "description": "The platform this alias names the entity on.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 4,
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
                "handle": {
                  "type": "string",
                  "description": "The entity's form on `platform`, stored as confirmed: `@kate_ops` on X, `@kate.example.org` on Bluesky, `u/kate` or `r/kate` on Reddit, a member ID such as `U012AB3CD` on Slack, or a plain-text name on LinkedIn. An empty string is a confirmed answer, not a missing one: it means the entity is sent as its name in plain text on that platform. The server checks length and surrounding whitespace only; whether a value is a valid handle on its platform is the client's check.\n",
                  "minLength": 0,
                  "maxLength": 200,
                  "pattern": "^(\\S(.*\\S)?)?$",
                  "x-oapi-codegen-extra-tags": {
                    "db": "handle"
                  },
                  "x-order": 5
                },
                "confirmedBy": {
                  "description": "ID of the user whose session last wrote the alias. Derived from the authenticated session on every write, never client-settable. Omitted when that user was later purged.\n",
                  "x-go-name": "ConfirmedBy",
                  "x-oapi-codegen-extra-tags": {
                    "db": "confirmed_by",
                    "json": "confirmedBy,omitempty"
                  },
                  "x-order": 6,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp the alias was first confirmed.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 7,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp the alias was last confirmed. Every write of the alias's key advances it, including one that stores the same handle again.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            },
            "description": "Mention aliases included on this page of results."
          }
        }
      },
      "MentionAliasPayload": {
        "type": "object",
        "description": "One confirmed alias to write. Contains only client-settable fields: the alias is keyed by (`entity`, `platform`), so there is no `id`; the owning `organizationId` comes from the session; `confirmedBy` is the caller; and the timestamps are server-generated.\n",
        "required": [
          "entity",
          "platform",
          "handle"
        ],
        "properties": {
          "entity": {
            "type": "string",
            "description": "The tag as written after `@`, without the `@`. Compared ignoring case; the stored alias keeps this casing.\n",
            "minLength": 1,
            "maxLength": 100,
            "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$"
          },
          "platform": {
            "x-go-type": "platformv1beta3.Platform",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/platform",
              "name": "platformv1beta3"
            },
            "description": "The platform this alias names the entity on.",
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
          "handle": {
            "type": "string",
            "description": "The entity's form on `platform`. Required, because the write replaces the stored handle: an empty string is the confirmed answer \"send the name as plain text\", never \"keep what is stored\".\n",
            "minLength": 0,
            "maxLength": 200,
            "pattern": "^(\\S(.*\\S)?)?$"
          }
        }
      },
      "MentionAliasesPayload": {
        "type": "object",
        "description": "The confirmed aliases to write in one all-or-nothing request.",
        "required": [
          "mentionAliases"
        ],
        "properties": {
          "mentionAliases": {
            "type": "array",
            "description": "Aliases to write, at most one per (`entity`, `platform`) key with `entity` compared ignoring case. A key named twice refuses the whole request with 400.\n",
            "minItems": 1,
            "maxItems": 250,
            "items": {
              "x-go-type": "MentionAliasPayload",
              "type": "object",
              "description": "One confirmed alias to write. Contains only client-settable fields: the alias is keyed by (`entity`, `platform`), so there is no `id`; the owning `organizationId` comes from the session; `confirmedBy` is the caller; and the timestamps are server-generated.\n",
              "required": [
                "entity",
                "platform",
                "handle"
              ],
              "properties": {
                "entity": {
                  "type": "string",
                  "description": "The tag as written after `@`, without the `@`. Compared ignoring case; the stored alias keeps this casing.\n",
                  "minLength": 1,
                  "maxLength": 100,
                  "pattern": "^[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?$"
                },
                "platform": {
                  "x-go-type": "platformv1beta3.Platform",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/platform",
                    "name": "platformv1beta3"
                  },
                  "description": "The platform this alias names the entity on.",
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
                "handle": {
                  "type": "string",
                  "description": "The entity's form on `platform`. Required, because the write replaces the stored handle: an empty string is the confirmed answer \"send the name as plain text\", never \"keep what is stored\".\n",
                  "minLength": 0,
                  "maxLength": 200,
                  "pattern": "^(\\S(.*\\S)?)?$"
                }
              }
            }
          }
        }
      }
    }
  }
};

export default MentionAliasSchema;
