/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const TenantEmailTemplateSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "TenantEmailTemplate",
    "description": "OpenAPI schema for tenant email templates: the named messages an\norganization registers so that its own systems can send them, through\nthe organization's mail relay, with only the variable values changing\nfrom send to send. The platform renders and delivers; the organization\nowns the content. Sending is the `tenant_email_message` construct.\nAuthorization: every operation here is an organization-administration\noperation. It requires the caller to be an Organization Admin or\nOrganization Owner of the organization named by `orgId` in the path (a\nProvider Admin is admitted too, as on every organization-administration\nroute), and is refused with 403 for anyone else. A keychain-scoped token (the\ncredential a sending worker holds, minted with `TokenCreatePayload`\n`keychainIds` and `organizationId`) is refused on every route of this\nconstruct, so a leaked worker credential cannot read or change a\ntemplate.\nOrganization scope: the organization is the `orgId` of the path and\nnothing else. It must be a concrete organization ID: the literal `all`,\nthe zero UUID and a malformed value are refused with 400, and an\n`X-Current-Orgid` header, a cookie or a stored preference is never\nconsulted. A template of another organization is never disclosed: an\nunknown slug and another organization's slug receive the same 404.\nBrowser access: none of these routes answers a CORS preflight or sets a\ncross-origin response header.\nRendering, HTML checks and the confirmation rule are stated once, on the\n`TenantEmailTemplate` schema, and in `docs/tenant-email-contract.md`.\n",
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
      "name": "tenantEmailTemplates",
      "description": "Operations related to the email templates of an organization."
    }
  ],
  "paths": {
    "/api/orgs/{orgId}/email/templates": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "tenantEmailTemplates"
        ],
        "summary": "List the email templates of an organization",
        "operationId": "getTenantEmailTemplates",
        "description": "Returns a page of the organization's live email templates, ordered by\n`slug`. Each template carries its full bodies, which can reach 200 KB,\nso a page holds at most 25 templates (`pageSize` default 10).\n",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID. Must be a concrete organization UUID; `all`, the zero UUID and a malformed value are refused with 400.",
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
            "description": "Number of templates per page. Default 10, at most 25.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 25,
              "default": 10
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Tenant email template page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of tenant email templates.",
                  "additionalProperties": false,
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "templates"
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
                    "templates": {
                      "type": "array",
                      "items": {
                        "x-go-type": "TenantEmailTemplate",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Tenant Email Template Schema",
                        "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "slug",
                          "category",
                          "subject",
                          "htmlBody",
                          "variables",
                          "listUnsubscribePost",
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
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
                          "slug": {
                            "type": "string",
                            "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
                            "minLength": 1,
                            "maxLength": 64,
                            "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
                            "x-oapi-codegen-extra-tags": {
                              "db": "slug"
                            },
                            "x-order": 3
                          },
                          "category": {
                            "x-go-name": "Category",
                            "x-oapi-codegen-extra-tags": {
                              "db": "category"
                            },
                            "x-order": 4,
                            "type": "string",
                            "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                            "enum": [
                              "confirmation",
                              "transactional"
                            ],
                            "x-enum-varnames": [
                              "TenantEmailTemplateCategoryConfirmation",
                              "TenantEmailTemplateCategoryTransactional"
                            ]
                          },
                          "subject": {
                            "type": "string",
                            "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "subject"
                            },
                            "x-order": 5
                          },
                          "htmlBody": {
                            "type": "string",
                            "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
                            "minLength": 1,
                            "maxLength": 102400,
                            "x-oapi-codegen-extra-tags": {
                              "db": "html_body"
                            },
                            "x-order": 6
                          },
                          "textBody": {
                            "type": "string",
                            "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
                            "maxLength": 102400,
                            "x-oapi-codegen-extra-tags": {
                              "db": "text_body",
                              "json": "textBody,omitempty"
                            },
                            "x-order": 7
                          },
                          "variables": {
                            "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "variables"
                            },
                            "x-order": 8,
                            "type": "array",
                            "maxItems": 50,
                            "items": {
                              "type": "object",
                              "description": "One variable a template declares.",
                              "additionalProperties": false,
                              "required": [
                                "name",
                                "maxLength"
                              ],
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                                  "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                                  "maxLength": 64
                                },
                                "required": {
                                  "type": "boolean",
                                  "default": false,
                                  "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                                },
                                "maxLength": {
                                  "type": "integer",
                                  "description": "Longest accepted value, counted in characters (runes).",
                                  "minimum": 1,
                                  "maximum": 2048
                                }
                              }
                            },
                            "x-go-type": "TenantEmailTemplateVariables"
                          },
                          "listUnsubscribePost": {
                            "type": "boolean",
                            "default": false,
                            "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "list_unsubscribe_post"
                            },
                            "x-order": 9
                          },
                          "createdAt": {
                            "description": "Server-generated creation time.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Server-generated time of the last write.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 11,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
                            "x-order": 12
                          }
                        }
                      },
                      "description": "Templates included on this page of results."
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
      }
    },
    "/api/orgs/{orgId}/email/templates/{templateSlug}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "tenantEmailTemplates"
        ],
        "summary": "Get an email template",
        "operationId": "getTenantEmailTemplate",
        "description": "Returns the organization's live template with this `slug`.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID. Must be a concrete organization UUID; `all`, the zero UUID and a malformed value are refused with 400.",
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
            "name": "templateSlug",
            "in": "path",
            "description": "The template's slug within the organization.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Template slug: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Tenant email template",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Tenant Email Template Schema",
                  "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "slug",
                    "category",
                    "subject",
                    "htmlBody",
                    "variables",
                    "listUnsubscribePost",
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                    "slug": {
                      "type": "string",
                      "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "slug"
                      },
                      "x-order": 3
                    },
                    "category": {
                      "x-go-name": "Category",
                      "x-oapi-codegen-extra-tags": {
                        "db": "category"
                      },
                      "x-order": 4,
                      "type": "string",
                      "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                      "enum": [
                        "confirmation",
                        "transactional"
                      ],
                      "x-enum-varnames": [
                        "TenantEmailTemplateCategoryConfirmation",
                        "TenantEmailTemplateCategoryTransactional"
                      ]
                    },
                    "subject": {
                      "type": "string",
                      "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "subject"
                      },
                      "x-order": 5
                    },
                    "htmlBody": {
                      "type": "string",
                      "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
                      "minLength": 1,
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "html_body"
                      },
                      "x-order": 6
                    },
                    "textBody": {
                      "type": "string",
                      "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "text_body",
                        "json": "textBody,omitempty"
                      },
                      "x-order": 7
                    },
                    "variables": {
                      "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "variables"
                      },
                      "x-order": 8,
                      "type": "array",
                      "maxItems": 50,
                      "items": {
                        "type": "object",
                        "description": "One variable a template declares.",
                        "additionalProperties": false,
                        "required": [
                          "name",
                          "maxLength"
                        ],
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                            "maxLength": 64
                          },
                          "required": {
                            "type": "boolean",
                            "default": false,
                            "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                          },
                          "maxLength": {
                            "type": "integer",
                            "description": "Longest accepted value, counted in characters (runes).",
                            "minimum": 1,
                            "maximum": 2048
                          }
                        }
                      },
                      "x-go-type": "TenantEmailTemplateVariables"
                    },
                    "listUnsubscribePost": {
                      "type": "boolean",
                      "default": false,
                      "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "list_unsubscribe_post"
                      },
                      "x-order": 9
                    },
                    "createdAt": {
                      "description": "Server-generated creation time.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Server-generated time of the last write.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 11,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
                      "x-order": 12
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
          "tenantEmailTemplates"
        ],
        "summary": "Create or replace an email template",
        "operationId": "upsertTenantEmailTemplate",
        "description": "Registers the template under `templateSlug`, or replaces the live\ntemplate that has this slug. The slug in the path is the only\nauthority for the slug: the body does not carry one. A replace keeps\nthe template's `id` and `createdAt`.\nThe body is validated as a whole before anything is stored, and a\nrefusal stores nothing: the payload must satisfy\n`TenantEmailTemplatePayload`; every template tag must be one of the\nMustache subset's three forms and balanced; every placeholder must be\ndeclared in `variables` and no name may be declared twice; the HTML\nmust pass the checks stated on `TenantEmailTemplate`; a `confirmation`\ntemplate must declare a required `confirmUrl` and carry a `{{confirmUrl}}` variable tag in each body. Each\nrefusal is a 400 that names the rule and the location (line and\ncolumn, element or attribute, variable name) and never echoes content.\nAn organization may hold at most 200 live templates; registering a\nnew slug past that is refused with 409. The request body is capped at\n256 KiB (413) and must be `application/json` (415).\nTemplate writes are audited as an organization event naming the actor\nand the slug, never the content.\n",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID. Must be a concrete organization UUID; `all`, the zero UUID and a malformed value are refused with 400.",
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
            "name": "templateSlug",
            "in": "path",
            "description": "The template's slug within the organization.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Template slug: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for `upsertTenantEmailTemplate`. Contains only client-settable fields. The `slug` is the `templateSlug` of the path, and the `id`, `organizationId` and timestamps are server-owned and not accepted.",
                "additionalProperties": false,
                "required": [
                  "category",
                  "subject",
                  "htmlBody",
                  "variables"
                ],
                "properties": {
                  "category": {
                    "type": "string",
                    "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                    "enum": [
                      "confirmation",
                      "transactional"
                    ],
                    "x-go-name": "TenantEmailTemplateCategory",
                    "x-enum-varnames": [
                      "TenantEmailTemplateCategoryConfirmation",
                      "TenantEmailTemplateCategoryTransactional"
                    ]
                  },
                  "subject": {
                    "type": "string",
                    "description": "Subject line, as a plain-text template (see `TenantEmailTemplate`).",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "htmlBody": {
                    "type": "string",
                    "description": "HTML part, as a template (see `TenantEmailTemplate`).",
                    "minLength": 1,
                    "maxLength": 102400
                  },
                  "textBody": {
                    "type": "string",
                    "description": "Optional plain-text part, as a template.",
                    "maxLength": 102400
                  },
                  "variables": {
                    "type": "array",
                    "description": "The variables a template declares. May be empty for a template with no placeholders. Stored in one JSON column; the generated Go type has hand-written `Scan` and `Value` methods.",
                    "maxItems": 50,
                    "items": {
                      "type": "object",
                      "description": "One variable a template declares.",
                      "additionalProperties": false,
                      "required": [
                        "name",
                        "maxLength"
                      ],
                      "properties": {
                        "name": {
                          "type": "string",
                          "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                          "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                          "maxLength": 64
                        },
                        "required": {
                          "type": "boolean",
                          "default": false,
                          "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                        },
                        "maxLength": {
                          "type": "integer",
                          "description": "Longest accepted value, counted in characters (runes).",
                          "minimum": 1,
                          "maximum": 2048
                        }
                      }
                    },
                    "x-go-type": "TenantEmailTemplateVariables"
                  },
                  "listUnsubscribePost": {
                    "type": "boolean",
                    "default": false,
                    "description": "Opt-in to `List-Unsubscribe-Post: List-Unsubscribe=One-Click` on a send that supplies an `unsubscribeUrl`. Omitted means false."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The existing template was replaced",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Tenant Email Template Schema",
                  "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "slug",
                    "category",
                    "subject",
                    "htmlBody",
                    "variables",
                    "listUnsubscribePost",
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                    "slug": {
                      "type": "string",
                      "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "slug"
                      },
                      "x-order": 3
                    },
                    "category": {
                      "x-go-name": "Category",
                      "x-oapi-codegen-extra-tags": {
                        "db": "category"
                      },
                      "x-order": 4,
                      "type": "string",
                      "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                      "enum": [
                        "confirmation",
                        "transactional"
                      ],
                      "x-enum-varnames": [
                        "TenantEmailTemplateCategoryConfirmation",
                        "TenantEmailTemplateCategoryTransactional"
                      ]
                    },
                    "subject": {
                      "type": "string",
                      "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "subject"
                      },
                      "x-order": 5
                    },
                    "htmlBody": {
                      "type": "string",
                      "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
                      "minLength": 1,
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "html_body"
                      },
                      "x-order": 6
                    },
                    "textBody": {
                      "type": "string",
                      "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "text_body",
                        "json": "textBody,omitempty"
                      },
                      "x-order": 7
                    },
                    "variables": {
                      "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "variables"
                      },
                      "x-order": 8,
                      "type": "array",
                      "maxItems": 50,
                      "items": {
                        "type": "object",
                        "description": "One variable a template declares.",
                        "additionalProperties": false,
                        "required": [
                          "name",
                          "maxLength"
                        ],
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                            "maxLength": 64
                          },
                          "required": {
                            "type": "boolean",
                            "default": false,
                            "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                          },
                          "maxLength": {
                            "type": "integer",
                            "description": "Longest accepted value, counted in characters (runes).",
                            "minimum": 1,
                            "maximum": 2048
                          }
                        }
                      },
                      "x-go-type": "TenantEmailTemplateVariables"
                    },
                    "listUnsubscribePost": {
                      "type": "boolean",
                      "default": false,
                      "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "list_unsubscribe_post"
                      },
                      "x-order": 9
                    },
                    "createdAt": {
                      "description": "Server-generated creation time.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Server-generated time of the last write.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 11,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
                      "x-order": 12
                    }
                  }
                }
              }
            }
          },
          "201": {
            "description": "The template was created",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Tenant Email Template Schema",
                  "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "slug",
                    "category",
                    "subject",
                    "htmlBody",
                    "variables",
                    "listUnsubscribePost",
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                    "slug": {
                      "type": "string",
                      "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
                      "x-oapi-codegen-extra-tags": {
                        "db": "slug"
                      },
                      "x-order": 3
                    },
                    "category": {
                      "x-go-name": "Category",
                      "x-oapi-codegen-extra-tags": {
                        "db": "category"
                      },
                      "x-order": 4,
                      "type": "string",
                      "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                      "enum": [
                        "confirmation",
                        "transactional"
                      ],
                      "x-enum-varnames": [
                        "TenantEmailTemplateCategoryConfirmation",
                        "TenantEmailTemplateCategoryTransactional"
                      ]
                    },
                    "subject": {
                      "type": "string",
                      "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "subject"
                      },
                      "x-order": 5
                    },
                    "htmlBody": {
                      "type": "string",
                      "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
                      "minLength": 1,
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "html_body"
                      },
                      "x-order": 6
                    },
                    "textBody": {
                      "type": "string",
                      "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
                      "maxLength": 102400,
                      "x-oapi-codegen-extra-tags": {
                        "db": "text_body",
                        "json": "textBody,omitempty"
                      },
                      "x-order": 7
                    },
                    "variables": {
                      "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "variables"
                      },
                      "x-order": 8,
                      "type": "array",
                      "maxItems": 50,
                      "items": {
                        "type": "object",
                        "description": "One variable a template declares.",
                        "additionalProperties": false,
                        "required": [
                          "name",
                          "maxLength"
                        ],
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                            "maxLength": 64
                          },
                          "required": {
                            "type": "boolean",
                            "default": false,
                            "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                          },
                          "maxLength": {
                            "type": "integer",
                            "description": "Longest accepted value, counted in characters (runes).",
                            "minimum": 1,
                            "maximum": 2048
                          }
                        }
                      },
                      "x-go-type": "TenantEmailTemplateVariables"
                    },
                    "listUnsubscribePost": {
                      "type": "boolean",
                      "default": false,
                      "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "list_unsubscribe_post"
                      },
                      "x-order": 9
                    },
                    "createdAt": {
                      "description": "Server-generated creation time.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Server-generated time of the last write.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 11,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
                      "x-order": 12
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
            "description": "Conflict - the organization already holds the maximum of 200 live templates and the slug is new. Nothing is stored.",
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
            "description": "Payload too large - the request body exceeds 256 KiB.",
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
          "415": {
            "description": "Unsupported media type - the request is not `application/json`.",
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
          "tenantEmailTemplates"
        ],
        "summary": "Delete an email template",
        "operationId": "deleteTenantEmailTemplate",
        "description": "Deletes the organization's live template with this slug. Messages\nalready recorded keep the slug they were sent with. The slug may be\nregistered again afterwards.\n",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "description": "Organization ID. Must be a concrete organization UUID; `all`, the zero UUID and a malformed value are refused with 400.",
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
            "name": "templateSlug",
            "in": "path",
            "description": "The template's slug within the organization.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Template slug: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "The template was deleted"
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
        "description": "Conflict - the organization already holds the maximum of 200 live templates and the slug is new. Nothing is stored.",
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
        "description": "Payload too large - the request body exceeds 256 KiB.",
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
      "415": {
        "description": "Unsupported media type - the request is not `application/json`.",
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
        "description": "Organization ID. Must be a concrete organization UUID; `all`, the zero UUID and a malformed value are refused with 400.",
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
      "templateSlug": {
        "name": "templateSlug",
        "in": "path",
        "description": "The template's slug within the organization.",
        "required": true,
        "schema": {
          "type": "string",
          "description": "Template slug: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
          "minLength": 1,
          "maxLength": 64,
          "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$"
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
        "description": "Number of templates per page. Default 10, at most 25.",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 25,
          "default": 10
        }
      }
    },
    "schemas": {
      "TenantEmailTemplate": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Tenant Email Template Schema",
        "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "slug",
          "category",
          "subject",
          "htmlBody",
          "variables",
          "listUnsubscribePost",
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
            "x-oapi-codegen-extra-tags": {
              "db": "id"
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
          "slug": {
            "type": "string",
            "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
            "x-oapi-codegen-extra-tags": {
              "db": "slug"
            },
            "x-order": 3
          },
          "category": {
            "x-go-name": "Category",
            "x-oapi-codegen-extra-tags": {
              "db": "category"
            },
            "x-order": 4,
            "type": "string",
            "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
            "enum": [
              "confirmation",
              "transactional"
            ],
            "x-enum-varnames": [
              "TenantEmailTemplateCategoryConfirmation",
              "TenantEmailTemplateCategoryTransactional"
            ]
          },
          "subject": {
            "type": "string",
            "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "subject"
            },
            "x-order": 5
          },
          "htmlBody": {
            "type": "string",
            "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
            "minLength": 1,
            "maxLength": 102400,
            "x-oapi-codegen-extra-tags": {
              "db": "html_body"
            },
            "x-order": 6
          },
          "textBody": {
            "type": "string",
            "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
            "maxLength": 102400,
            "x-oapi-codegen-extra-tags": {
              "db": "text_body",
              "json": "textBody,omitempty"
            },
            "x-order": 7
          },
          "variables": {
            "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "variables"
            },
            "x-order": 8,
            "type": "array",
            "maxItems": 50,
            "items": {
              "type": "object",
              "description": "One variable a template declares.",
              "additionalProperties": false,
              "required": [
                "name",
                "maxLength"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                  "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                  "maxLength": 64
                },
                "required": {
                  "type": "boolean",
                  "default": false,
                  "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                },
                "maxLength": {
                  "type": "integer",
                  "description": "Longest accepted value, counted in characters (runes).",
                  "minimum": 1,
                  "maximum": 2048
                }
              }
            },
            "x-go-type": "TenantEmailTemplateVariables"
          },
          "listUnsubscribePost": {
            "type": "boolean",
            "default": false,
            "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "list_unsubscribe_post"
            },
            "x-order": 9
          },
          "createdAt": {
            "description": "Server-generated creation time.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 10,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Server-generated time of the last write.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 11,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
            "x-order": 12
          }
        }
      },
      "TenantEmailTemplateSlug": {
        "type": "string",
        "description": "Template slug: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$"
      },
      "TenantEmailTemplateCategory": {
        "type": "string",
        "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
        "enum": [
          "confirmation",
          "transactional"
        ],
        "x-go-name": "TenantEmailTemplateCategory",
        "x-enum-varnames": [
          "TenantEmailTemplateCategoryConfirmation",
          "TenantEmailTemplateCategoryTransactional"
        ]
      },
      "TenantEmailTemplateVariable": {
        "type": "object",
        "description": "One variable a template declares.",
        "additionalProperties": false,
        "required": [
          "name",
          "maxLength"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
            "maxLength": 64
          },
          "required": {
            "type": "boolean",
            "default": false,
            "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
          },
          "maxLength": {
            "type": "integer",
            "description": "Longest accepted value, counted in characters (runes).",
            "minimum": 1,
            "maximum": 2048
          }
        }
      },
      "TenantEmailTemplateVariables": {
        "type": "array",
        "description": "The variables a template declares. May be empty for a template with no placeholders. Stored in one JSON column; the generated Go type has hand-written `Scan` and `Value` methods.",
        "maxItems": 50,
        "items": {
          "type": "object",
          "description": "One variable a template declares.",
          "additionalProperties": false,
          "required": [
            "name",
            "maxLength"
          ],
          "properties": {
            "name": {
              "type": "string",
              "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
              "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
              "maxLength": 64
            },
            "required": {
              "type": "boolean",
              "default": false,
              "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
            },
            "maxLength": {
              "type": "integer",
              "description": "Longest accepted value, counted in characters (runes).",
              "minimum": 1,
              "maximum": 2048
            }
          }
        },
        "x-go-type": "TenantEmailTemplateVariables"
      },
      "TenantEmailTemplatePayload": {
        "type": "object",
        "description": "Payload for `upsertTenantEmailTemplate`. Contains only client-settable fields. The `slug` is the `templateSlug` of the path, and the `id`, `organizationId` and timestamps are server-owned and not accepted.",
        "additionalProperties": false,
        "required": [
          "category",
          "subject",
          "htmlBody",
          "variables"
        ],
        "properties": {
          "category": {
            "type": "string",
            "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
            "enum": [
              "confirmation",
              "transactional"
            ],
            "x-go-name": "TenantEmailTemplateCategory",
            "x-enum-varnames": [
              "TenantEmailTemplateCategoryConfirmation",
              "TenantEmailTemplateCategoryTransactional"
            ]
          },
          "subject": {
            "type": "string",
            "description": "Subject line, as a plain-text template (see `TenantEmailTemplate`).",
            "minLength": 1,
            "maxLength": 255
          },
          "htmlBody": {
            "type": "string",
            "description": "HTML part, as a template (see `TenantEmailTemplate`).",
            "minLength": 1,
            "maxLength": 102400
          },
          "textBody": {
            "type": "string",
            "description": "Optional plain-text part, as a template.",
            "maxLength": 102400
          },
          "variables": {
            "type": "array",
            "description": "The variables a template declares. May be empty for a template with no placeholders. Stored in one JSON column; the generated Go type has hand-written `Scan` and `Value` methods.",
            "maxItems": 50,
            "items": {
              "type": "object",
              "description": "One variable a template declares.",
              "additionalProperties": false,
              "required": [
                "name",
                "maxLength"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                  "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                  "maxLength": 64
                },
                "required": {
                  "type": "boolean",
                  "default": false,
                  "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                },
                "maxLength": {
                  "type": "integer",
                  "description": "Longest accepted value, counted in characters (runes).",
                  "minimum": 1,
                  "maximum": 2048
                }
              }
            },
            "x-go-type": "TenantEmailTemplateVariables"
          },
          "listUnsubscribePost": {
            "type": "boolean",
            "default": false,
            "description": "Opt-in to `List-Unsubscribe-Post: List-Unsubscribe=One-Click` on a send that supplies an `unsubscribeUrl`. Omitted means false."
          }
        }
      },
      "TenantEmailTemplatePage": {
        "type": "object",
        "description": "Paginated collection of tenant email templates.",
        "additionalProperties": false,
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "templates"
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
          "templates": {
            "type": "array",
            "items": {
              "x-go-type": "TenantEmailTemplate",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Tenant Email Template Schema",
              "description": "Server-returned tenant email template: one named message an organization\nregistered so that its own systems can send it, through the organization's\nmail relay, with only the variable values changing from send to send. The\norganization owns the whole message (subject, HTML, optional text part);\nthe platform only renders and delivers it. An organization addresses a\ntemplate by its `slug`, which is unique among the organization's live\ntemplates.\nTemplates are written with `upsertTenantEmailTemplate` and are never\nsent as written: a send names a template and supplies `variables`\n(`TenantEmailSendRequest`), and the server renders the stored template\nwith them.\nRendering uses a deliberately small Mustache subset. A tag is\n`{{name}}`, `{{#name}}` or `{{/name}}`, with optional spaces inside the\nbraces and `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`. Every other\nMustache construct (`{{{x}}}`, `{{&x}}`, `{{>x}}`, `{{^x}}`, `{{!x}}`,\n`{{=x}}`, dotted names, an unclosed `{{`, a stray `}}`, a mismatched or\nunclosed section, sections nested deeper than 4) is refused at write time\nwith the construct, line and column named. `{{name}}` is replaced by the\nvariable's value, HTML-escaped in `htmlBody`, inserted as-is in `textBody`\nand in `subject`. A section `{{#name}}...{{/name}}` renders its inner part\nonly when the variable's value is non-empty; an absent optional variable\nis empty. A section open or close tag that stands alone on its line (only\nspaces or tabs around it) is a standalone tag: the whole line, including\nits line ending, is removed from the output. A `{{name}}` variable tag\nnever makes a line standalone. Every placeholder in `subject`, `htmlBody`\nand `textBody` must be declared in `variables`.\nThe `subject` is itself a template (it may be exactly `{{subject}}`) and\nis rendered as plain text, without HTML escaping. A rendered subject that\ncontains a carriage return, a line feed or any other control character is\nrefused, and a rendered subject is at most 998 bytes.\n`htmlBody` is checked at write time and again after rendering: it is\nrefused, never silently altered, when it contains an active or form\nelement, an event-handler attribute, a script URL or a placeholder in a\nposition where a value could change the markup. Realistic email HTML is\naccepted: a full document with a doctype, head, meta, title and style,\ntable layout, inline `style` attributes, HTML comments including Microsoft\nOffice conditional comments (`<!--[if mso]>...<![endif]-->`), `img`, and\n`<a href=\"{{someUrl}}\">` with a placeholder inside a quoted attribute value.\nIn a URL attribute a placeholder is either a URL variable occupying the\nwhole attribute value, or a value that follows a static `https://host/`\nprefix and is not a URL variable (no `://`, no leading `//`, no whitespace\nor control character; see `docs/tenant-email-contract.md`).\nThe full rule set is in `docs/tenant-email-contract.md`.\nA `confirmation` template must declare a required `confirmUrl` variable\nand carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody`\nwhen one is present). A `{{#confirmUrl}}` section tag alone does not count. A\n`transactional` template has no such rule, and no rule restricts it to\npreviously verified recipients.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "slug",
                "category",
                "subject",
                "htmlBody",
                "variables",
                "listUnsubscribePost",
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
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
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
                "slug": {
                  "type": "string",
                  "description": "The template's name within the organization, taken from the `templateSlug` of the request path. Lowercase letters, digits and hyphens, starting and ending with a letter or digit. Unique among the organization's live templates, and fixed for the life of the template.\n",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
                  "x-oapi-codegen-extra-tags": {
                    "db": "slug"
                  },
                  "x-order": 3
                },
                "category": {
                  "x-go-name": "Category",
                  "x-oapi-codegen-extra-tags": {
                    "db": "category"
                  },
                  "x-order": 4,
                  "type": "string",
                  "description": "What the template is for. `confirmation` must declare a required `confirmUrl` variable and carry a `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present); a `{{#confirmUrl}}` section tag alone does not count. `transactional` has no such rule and no rule restricting it to previously verified recipients. The per-recipient caps, the idempotency rule and every other send check apply to both alike.",
                  "enum": [
                    "confirmation",
                    "transactional"
                  ],
                  "x-enum-varnames": [
                    "TenantEmailTemplateCategoryConfirmation",
                    "TenantEmailTemplateCategoryTransactional"
                  ]
                },
                "subject": {
                  "type": "string",
                  "description": "Subject line, as a plain-text template. May be exactly `{{subject}}`. Rendered without HTML escaping; a rendered subject containing a control character (CR and LF included) is refused at send time.\n",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "subject"
                  },
                  "x-order": 5
                },
                "htmlBody": {
                  "type": "string",
                  "description": "HTML part, as a template. Checked as the description of this schema states, at write time and again after rendering.",
                  "minLength": 1,
                  "maxLength": 102400,
                  "x-oapi-codegen-extra-tags": {
                    "db": "html_body"
                  },
                  "x-order": 6
                },
                "textBody": {
                  "type": "string",
                  "description": "Optional plain-text part, as a template. Sent as the alternative to `htmlBody` when present.",
                  "maxLength": 102400,
                  "x-oapi-codegen-extra-tags": {
                    "db": "text_body",
                    "json": "textBody,omitempty"
                  },
                  "x-order": 7
                },
                "variables": {
                  "description": "The variables the template may use. Each placeholder in `subject`, `htmlBody` and `textBody` names one of them, and a send may supply only these. Names are unique within the list.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "variables"
                  },
                  "x-order": 8,
                  "type": "array",
                  "maxItems": 50,
                  "items": {
                    "type": "object",
                    "description": "One variable a template declares.",
                    "additionalProperties": false,
                    "required": [
                      "name",
                      "maxLength"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Variable name, matched case-sensitively by placeholders. A name that, lowercased, ends in `url` (`confirmUrl`, `unsubscribeUrl`) is a URL variable: its value must be an `https` URL whose host belongs to the organization's verified from-domain.",
                        "pattern": "^[A-Za-z][A-Za-z0-9_]{0,63}$",
                        "maxLength": 64
                      },
                      "required": {
                        "type": "boolean",
                        "default": false,
                        "description": "True when a send must supply a non-empty value. A required variable that is absent or empty is refused with 400."
                      },
                      "maxLength": {
                        "type": "integer",
                        "description": "Longest accepted value, counted in characters (runes).",
                        "minimum": 1,
                        "maximum": 2048
                      }
                    }
                  },
                  "x-go-type": "TenantEmailTemplateVariables"
                },
                "listUnsubscribePost": {
                  "type": "boolean",
                  "default": false,
                  "description": "Opt-in to the one-click unsubscribe signal. When a send supplies an `unsubscribeUrl`, the message always carries `List-Unsubscribe: <url>`. Only when this is true does it also carry `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, which promises that a POST to that URL unsubscribes the recipient. Default false.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "list_unsubscribe_post"
                  },
                  "x-order": 9
                },
                "createdAt": {
                  "description": "Server-generated creation time.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 10,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Server-generated time of the last write.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 11,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Set when the template is deleted. A deleted template is never returned and its slug may be registered again.",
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
                  "x-order": 12
                }
              }
            },
            "description": "Templates included on this page of results."
          }
        }
      }
    }
  }
};

export default TenantEmailTemplateSchema;
