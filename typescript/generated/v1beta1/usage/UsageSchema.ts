/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const UsageSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Usage",
    "description": "OpenAPI schema for anonymous, aggregated usage counts submitted by desktop clients.",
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
  "tags": [
    {
      "name": "Usage",
      "description": "Operations related to anonymous usage counts"
    }
  ],
  "paths": {
    "/api/usage/link-clicks": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Usage"
        ],
        "summary": "Submit a batch of link click counts",
        "description": "Accepts one batch of per-day counts of how often a person opened each documentation or web link from the desktop client, so maintainers learn which links are used. A count carries a day, a link id, the surface the click came from and how many clicks there were; it never carries a URL, a query string, a fragment or a platform path. Authentication is the per-client-kind, per-release-channel pre-shared key in the X-Client-Key header and nothing else: there is deliberately no bearer alternative, so Cloud never attaches an organization or an account to a count. The server enforces a body cap, strict decoding (unknown fields are rejected), rate limits and a bounded retention, and stores no client IP address. A batch that repeats a day, link id and surface is rejected whole with a 400, and so is a batch with a day later than tomorrow (UTC) or older than 35 days. A client sends a batch only while the person's anonymous usage statistics setting is on. See docs/usage-link-clicks-contract.md.",
        "operationId": "submitLinkClickCounts",
        "security": [
          {
            "clientKey": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "One batch of link click counts from one install. Every object in this schema is closed (additionalProperties: false), so a client sending an unknown field gets a 400 rather than a silently widened report.",
                "additionalProperties": false,
                "required": [
                  "installId",
                  "client",
                  "counts"
                ],
                "properties": {
                  "installId": {
                    "type": "string",
                    "title": "Install ID",
                    "format": "uuid",
                    "description": "Random per-install id: a uuid4 minted once per install and reused, never derived from hardware, an account or a name. It lets the server count how many computers clicked a link, not who they are. It is not an account id and Cloud never joins it to one."
                  },
                  "client": {
                    "type": "object",
                    "title": "Client",
                    "description": "The client build that produced this batch.",
                    "additionalProperties": false,
                    "required": [
                      "kind",
                      "version",
                      "channel"
                    ],
                    "properties": {
                      "kind": {
                        "type": "string",
                        "title": "Kind",
                        "enum": [
                          "blowhorn-desktop"
                        ],
                        "description": "The client that produced this batch."
                      },
                      "version": {
                        "type": "string",
                        "title": "Version",
                        "minLength": 1,
                        "maxLength": 64,
                        "description": "Client version, for example the app release version."
                      },
                      "channel": {
                        "type": "string",
                        "title": "Channel",
                        "minLength": 1,
                        "maxLength": 64,
                        "description": "Release channel the client build belongs to. Kept a free string rather than an enum: channel names are release-process values, and a new channel must not make older clients' batches undecodable."
                      }
                    }
                  },
                  "counts": {
                    "type": "array",
                    "title": "Counts",
                    "minItems": 1,
                    "maxItems": 40,
                    "description": "The counts in this batch. A client sends at most one count per day, link and surface.",
                    "items": {
                      "type": "object",
                      "description": "How many times one link was opened from one surface on one day on one install. It identifies the link by a coarse id, never by the URL that was opened.",
                      "additionalProperties": false,
                      "required": [
                        "day",
                        "linkId",
                        "surface",
                        "count"
                      ],
                      "properties": {
                        "day": {
                          "type": "string",
                          "title": "Day",
                          "format": "date",
                          "description": "The calendar day of the clicks, as `YYYY-MM-DD` in the client's local time zone. A date and not a time, so a count does not say when in the day anyone clicked."
                        },
                        "linkId": {
                          "type": "string",
                          "title": "Link ID",
                          "x-id-format": "external",
                          "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
                          "maxLength": 200,
                          "description": "Coarse id of the link: `docs:<key>` for a link the client's documentation table names, otherwise `host:<hostname>`. The pattern has no room for a path, a query string, a fragment, a port or a user name (after `host:` only letters, digits, `.` and `-`; after `docs:` only those and `_`), because those can name an account."
                        },
                        "surface": {
                          "type": "string",
                          "title": "Surface",
                          "pattern": "^[a-z][a-z0-9_-]*$",
                          "maxLength": 64,
                          "description": "Where in the client the click came from, for example `popover-link`, `console-link` or `console-tip`. Deliberately a patterned string, not a closed enum: a client names a new surface over time, and a closed enum would make the server reject a whole batch that carries one it does not know yet. Consumers treat an unknown surface as opaque, never as an error."
                        },
                        "count": {
                          "type": "integer",
                          "title": "Count",
                          "minimum": 1,
                          "maximum": 100000,
                          "description": "How many clicks the client counted for this day, link and surface. A day with no clicks is not sent."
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
          "202": {
            "description": "Link click counts accepted",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "accepted"
                  ],
                  "properties": {
                    "accepted": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "How many counts were added: always the number of counts in the batch, because a batch is added whole or not at all (any answer other than 202 adds nothing). Counts are added to the stored total for their day, link, surface and install; a resent count is not deduplicated, so a client discards a batch once it is accepted."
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
            "description": "No valid X-Client-Key. A missing, revoked, expired, not-yet-valid or unknown key all answer alike, so key existence is not an oracle. A bearer token is not accepted on this route. Rotate the client key.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "message"
                  ],
                  "properties": {
                    "message": {
                      "type": "string",
                      "description": "The refusal, for example \"Client key required for operation is invalid or missing\"."
                    }
                  }
                }
              }
            }
          },
          "413": {
            "description": "The request body exceeds the 16 KB cap. Do not retry the same body.",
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
            "description": "Rate limit exceeded; retry after the Retry-After interval.",
            "headers": {
              "Retry-After": {
                "description": "Seconds to wait before retrying; always a whole number of at least 1.",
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
    "/api/usage/link-clicks/totals": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Usage"
        ],
        "summary": "Read link click totals",
        "description": "Returns the stored link click counts summed over a range of UTC days: the overall number of clicks and of distinct computers (install ids), and the same two figures for each link. Provider administrators only: a caller who is not a provider administrator gets a 404 exactly like an unknown route, so the route's existence is not disclosed. The overall `computers` figure counts each install once across the whole range and every link (COUNT(DISTINCT install_id)); it is not the sum of the per-link figures, because one computer that opened two links is in both. The read never returns an install id, an organization or an account. It also carries `failureContextMisfits`, the count of failure reports first stored in the range whose context names a field that does not fit their surface (see docs/diagnostics-support-contract.md). See docs/usage-link-clicks-contract.md.",
        "operationId": "getLinkClickTotals",
        "security": [
          {
            "jwt": []
          }
        ],
        "parameters": [
          {
            "name": "from",
            "in": "query",
            "required": false,
            "description": "First UTC day of the range, `YYYY-MM-DD`, inclusive. When absent the range starts at the earliest stored day. A `from` later than `to` is a 400.",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "to",
            "in": "query",
            "required": false,
            "description": "Last UTC day of the range, `YYYY-MM-DD`, inclusive. When absent the range ends at today (UTC).",
            "schema": {
              "type": "string",
              "format": "date"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Link click totals for the range",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Link click counts summed over a range of UTC days, and the count of failure reports whose context does not fit their surface over the same days. A response, not a request body: nothing in it is client-settable, and it carries no install id, organization or account.",
                  "additionalProperties": false,
                  "required": [
                    "from",
                    "to",
                    "clicks",
                    "computers",
                    "links",
                    "failureContextMisfits"
                  ],
                  "properties": {
                    "from": {
                      "type": "string",
                      "title": "From",
                      "format": "date",
                      "description": "The first UTC day the totals cover, inclusive, as resolved by the server."
                    },
                    "to": {
                      "type": "string",
                      "title": "To",
                      "format": "date",
                      "description": "The last UTC day the totals cover, inclusive, as resolved by the server."
                    },
                    "clicks": {
                      "type": "integer",
                      "title": "Clicks",
                      "minimum": 0,
                      "description": "Total clicks over the range, across every link and surface."
                    },
                    "computers": {
                      "type": "integer",
                      "title": "Computers",
                      "minimum": 0,
                      "description": "Distinct installs that clicked anything in the range, that is COUNT(DISTINCT install_id) over all links. Not the sum of the per-link `computers` figures, which would count an install once per link it opened."
                    },
                    "links": {
                      "type": "array",
                      "title": "Links",
                      "description": "One entry per link with at least one click in the range.",
                      "items": {
                        "type": "object",
                        "description": "Link click totals for one link over the range.",
                        "additionalProperties": false,
                        "required": [
                          "linkId",
                          "clicks",
                          "computers"
                        ],
                        "properties": {
                          "linkId": {
                            "type": "string",
                            "title": "Link ID",
                            "x-id-format": "external",
                            "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
                            "maxLength": 200,
                            "description": "Coarse id of the link, as in LinkClickCount.linkId."
                          },
                          "clicks": {
                            "type": "integer",
                            "title": "Clicks",
                            "minimum": 0,
                            "description": "Clicks on this link over the range, across surfaces."
                          },
                          "computers": {
                            "type": "integer",
                            "title": "Computers",
                            "minimum": 0,
                            "description": "Distinct installs that clicked this link in the range."
                          }
                        }
                      }
                    },
                    "failureContextMisfits": {
                      "type": "array",
                      "title": "Failure Context Misfits",
                      "description": "One entry per surface and context field with at least one failure report first stored in the range (by the UTC day it was first stored, never again on a repeat) whose `failure.context` carries that field although it does not fit that `failure.surface`, ordered by `surface` and then by `field`, each in ascending character order. Empty when there are none. A report with two fields that do not fit is in two entries. Which field fits which surface is owned by docs/diagnostics-support-contract.md (Surfaces, context and repeats). Never joined to a link count, and it carries no report content.",
                      "items": {
                        "type": "object",
                        "description": "How many failure reports first stored in the range came from one surface with one context field that does not fit it.",
                        "additionalProperties": false,
                        "required": [
                          "surface",
                          "field",
                          "reports"
                        ],
                        "properties": {
                          "surface": {
                            "type": "string",
                            "title": "Surface",
                            "enum": [
                              "tray",
                              "popover",
                              "console",
                              "service",
                              "extension",
                              "cli"
                            ],
                            "x-enum-varnames": [
                              "FailureContextMisfitTotalSurfaceTray",
                              "FailureContextMisfitTotalSurfacePopover",
                              "FailureContextMisfitTotalSurfaceConsole",
                              "FailureContextMisfitTotalSurfaceService",
                              "FailureContextMisfitTotalSurfaceExtension",
                              "FailureContextMisfitTotalSurfaceCli"
                            ],
                            "description": "The report's `failure.surface`, as in FailureDiagnostic."
                          },
                          "field": {
                            "type": "string",
                            "title": "Field",
                            "enum": [
                              "driver",
                              "browserMajor",
                              "extensionVersion",
                              "exitCode"
                            ],
                            "x-enum-varnames": [
                              "FailureContextMisfitTotalFieldDriver",
                              "FailureContextMisfitTotalFieldBrowserMajor",
                              "FailureContextMisfitTotalFieldExtensionVersion",
                              "FailureContextMisfitTotalFieldExitCode"
                            ],
                            "description": "The `failure.context` field that does not fit the surface. Only these four can fail to fit: `command`, `platform` and `route` fit every surface."
                          },
                          "reports": {
                            "type": "integer",
                            "title": "Reports",
                            "minimum": 0,
                            "description": "Failure reports first stored in the range with this surface and this field, each counted once however often it repeated."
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
    "parameters": {
      "linkClickTotalsFrom": {
        "name": "from",
        "in": "query",
        "required": false,
        "description": "First UTC day of the range, `YYYY-MM-DD`, inclusive. When absent the range starts at the earliest stored day. A `from` later than `to` is a 400.",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      "linkClickTotalsTo": {
        "name": "to",
        "in": "query",
        "required": false,
        "description": "Last UTC day of the range, `YYYY-MM-DD`, inclusive. When absent the range ends at today (UTC).",
        "schema": {
          "type": "string",
          "format": "date"
        }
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
      "ClientKeyUnauthorized": {
        "description": "No valid X-Client-Key. A missing, revoked, expired, not-yet-valid or unknown key all answer alike, so key existence is not an oracle. A bearer token is not accepted on this route. Rotate the client key.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "required": [
                "message"
              ],
              "properties": {
                "message": {
                  "type": "string",
                  "description": "The refusal, for example \"Client key required for operation is invalid or missing\"."
                }
              }
            }
          }
        }
      },
      "PayloadTooLarge": {
        "description": "The request body exceeds the 16 KB cap. Do not retry the same body.",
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
      "RateLimited": {
        "description": "Rate limit exceeded; retry after the Retry-After interval.",
        "headers": {
          "Retry-After": {
            "description": "Seconds to wait before retrying; always a whole number of at least 1.",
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
      "clientKey": {
        "type": "apiKey",
        "in": "header",
        "name": "X-Client-Key",
        "description": "Per-client-kind, per-release-channel pre-shared key, of the form `<key id>.<secret>`. At least two keys are valid at any time so rotation never breaks old builds. The key ships in the app, so it is a speed bump plus a revocation handle, not a strong secret."
      },
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "LinkClickBatchPayload": {
        "type": "object",
        "description": "One batch of link click counts from one install. Every object in this schema is closed (additionalProperties: false), so a client sending an unknown field gets a 400 rather than a silently widened report.",
        "additionalProperties": false,
        "required": [
          "installId",
          "client",
          "counts"
        ],
        "properties": {
          "installId": {
            "type": "string",
            "title": "Install ID",
            "format": "uuid",
            "description": "Random per-install id: a uuid4 minted once per install and reused, never derived from hardware, an account or a name. It lets the server count how many computers clicked a link, not who they are. It is not an account id and Cloud never joins it to one."
          },
          "client": {
            "type": "object",
            "title": "Client",
            "description": "The client build that produced this batch.",
            "additionalProperties": false,
            "required": [
              "kind",
              "version",
              "channel"
            ],
            "properties": {
              "kind": {
                "type": "string",
                "title": "Kind",
                "enum": [
                  "blowhorn-desktop"
                ],
                "description": "The client that produced this batch."
              },
              "version": {
                "type": "string",
                "title": "Version",
                "minLength": 1,
                "maxLength": 64,
                "description": "Client version, for example the app release version."
              },
              "channel": {
                "type": "string",
                "title": "Channel",
                "minLength": 1,
                "maxLength": 64,
                "description": "Release channel the client build belongs to. Kept a free string rather than an enum: channel names are release-process values, and a new channel must not make older clients' batches undecodable."
              }
            }
          },
          "counts": {
            "type": "array",
            "title": "Counts",
            "minItems": 1,
            "maxItems": 40,
            "description": "The counts in this batch. A client sends at most one count per day, link and surface.",
            "items": {
              "type": "object",
              "description": "How many times one link was opened from one surface on one day on one install. It identifies the link by a coarse id, never by the URL that was opened.",
              "additionalProperties": false,
              "required": [
                "day",
                "linkId",
                "surface",
                "count"
              ],
              "properties": {
                "day": {
                  "type": "string",
                  "title": "Day",
                  "format": "date",
                  "description": "The calendar day of the clicks, as `YYYY-MM-DD` in the client's local time zone. A date and not a time, so a count does not say when in the day anyone clicked."
                },
                "linkId": {
                  "type": "string",
                  "title": "Link ID",
                  "x-id-format": "external",
                  "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
                  "maxLength": 200,
                  "description": "Coarse id of the link: `docs:<key>` for a link the client's documentation table names, otherwise `host:<hostname>`. The pattern has no room for a path, a query string, a fragment, a port or a user name (after `host:` only letters, digits, `.` and `-`; after `docs:` only those and `_`), because those can name an account."
                },
                "surface": {
                  "type": "string",
                  "title": "Surface",
                  "pattern": "^[a-z][a-z0-9_-]*$",
                  "maxLength": 64,
                  "description": "Where in the client the click came from, for example `popover-link`, `console-link` or `console-tip`. Deliberately a patterned string, not a closed enum: a client names a new surface over time, and a closed enum would make the server reject a whole batch that carries one it does not know yet. Consumers treat an unknown surface as opaque, never as an error."
                },
                "count": {
                  "type": "integer",
                  "title": "Count",
                  "minimum": 1,
                  "maximum": 100000,
                  "description": "How many clicks the client counted for this day, link and surface. A day with no clicks is not sent."
                }
              }
            }
          }
        }
      },
      "LinkClickCount": {
        "type": "object",
        "description": "How many times one link was opened from one surface on one day on one install. It identifies the link by a coarse id, never by the URL that was opened.",
        "additionalProperties": false,
        "required": [
          "day",
          "linkId",
          "surface",
          "count"
        ],
        "properties": {
          "day": {
            "type": "string",
            "title": "Day",
            "format": "date",
            "description": "The calendar day of the clicks, as `YYYY-MM-DD` in the client's local time zone. A date and not a time, so a count does not say when in the day anyone clicked."
          },
          "linkId": {
            "type": "string",
            "title": "Link ID",
            "x-id-format": "external",
            "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
            "maxLength": 200,
            "description": "Coarse id of the link: `docs:<key>` for a link the client's documentation table names, otherwise `host:<hostname>`. The pattern has no room for a path, a query string, a fragment, a port or a user name (after `host:` only letters, digits, `.` and `-`; after `docs:` only those and `_`), because those can name an account."
          },
          "surface": {
            "type": "string",
            "title": "Surface",
            "pattern": "^[a-z][a-z0-9_-]*$",
            "maxLength": 64,
            "description": "Where in the client the click came from, for example `popover-link`, `console-link` or `console-tip`. Deliberately a patterned string, not a closed enum: a client names a new surface over time, and a closed enum would make the server reject a whole batch that carries one it does not know yet. Consumers treat an unknown surface as opaque, never as an error."
          },
          "count": {
            "type": "integer",
            "title": "Count",
            "minimum": 1,
            "maximum": 100000,
            "description": "How many clicks the client counted for this day, link and surface. A day with no clicks is not sent."
          }
        }
      },
      "LinkClickTotals": {
        "type": "object",
        "description": "Link click counts summed over a range of UTC days, and the count of failure reports whose context does not fit their surface over the same days. A response, not a request body: nothing in it is client-settable, and it carries no install id, organization or account.",
        "additionalProperties": false,
        "required": [
          "from",
          "to",
          "clicks",
          "computers",
          "links",
          "failureContextMisfits"
        ],
        "properties": {
          "from": {
            "type": "string",
            "title": "From",
            "format": "date",
            "description": "The first UTC day the totals cover, inclusive, as resolved by the server."
          },
          "to": {
            "type": "string",
            "title": "To",
            "format": "date",
            "description": "The last UTC day the totals cover, inclusive, as resolved by the server."
          },
          "clicks": {
            "type": "integer",
            "title": "Clicks",
            "minimum": 0,
            "description": "Total clicks over the range, across every link and surface."
          },
          "computers": {
            "type": "integer",
            "title": "Computers",
            "minimum": 0,
            "description": "Distinct installs that clicked anything in the range, that is COUNT(DISTINCT install_id) over all links. Not the sum of the per-link `computers` figures, which would count an install once per link it opened."
          },
          "links": {
            "type": "array",
            "title": "Links",
            "description": "One entry per link with at least one click in the range.",
            "items": {
              "type": "object",
              "description": "Link click totals for one link over the range.",
              "additionalProperties": false,
              "required": [
                "linkId",
                "clicks",
                "computers"
              ],
              "properties": {
                "linkId": {
                  "type": "string",
                  "title": "Link ID",
                  "x-id-format": "external",
                  "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
                  "maxLength": 200,
                  "description": "Coarse id of the link, as in LinkClickCount.linkId."
                },
                "clicks": {
                  "type": "integer",
                  "title": "Clicks",
                  "minimum": 0,
                  "description": "Clicks on this link over the range, across surfaces."
                },
                "computers": {
                  "type": "integer",
                  "title": "Computers",
                  "minimum": 0,
                  "description": "Distinct installs that clicked this link in the range."
                }
              }
            }
          },
          "failureContextMisfits": {
            "type": "array",
            "title": "Failure Context Misfits",
            "description": "One entry per surface and context field with at least one failure report first stored in the range (by the UTC day it was first stored, never again on a repeat) whose `failure.context` carries that field although it does not fit that `failure.surface`, ordered by `surface` and then by `field`, each in ascending character order. Empty when there are none. A report with two fields that do not fit is in two entries. Which field fits which surface is owned by docs/diagnostics-support-contract.md (Surfaces, context and repeats). Never joined to a link count, and it carries no report content.",
            "items": {
              "type": "object",
              "description": "How many failure reports first stored in the range came from one surface with one context field that does not fit it.",
              "additionalProperties": false,
              "required": [
                "surface",
                "field",
                "reports"
              ],
              "properties": {
                "surface": {
                  "type": "string",
                  "title": "Surface",
                  "enum": [
                    "tray",
                    "popover",
                    "console",
                    "service",
                    "extension",
                    "cli"
                  ],
                  "x-enum-varnames": [
                    "FailureContextMisfitTotalSurfaceTray",
                    "FailureContextMisfitTotalSurfacePopover",
                    "FailureContextMisfitTotalSurfaceConsole",
                    "FailureContextMisfitTotalSurfaceService",
                    "FailureContextMisfitTotalSurfaceExtension",
                    "FailureContextMisfitTotalSurfaceCli"
                  ],
                  "description": "The report's `failure.surface`, as in FailureDiagnostic."
                },
                "field": {
                  "type": "string",
                  "title": "Field",
                  "enum": [
                    "driver",
                    "browserMajor",
                    "extensionVersion",
                    "exitCode"
                  ],
                  "x-enum-varnames": [
                    "FailureContextMisfitTotalFieldDriver",
                    "FailureContextMisfitTotalFieldBrowserMajor",
                    "FailureContextMisfitTotalFieldExtensionVersion",
                    "FailureContextMisfitTotalFieldExitCode"
                  ],
                  "description": "The `failure.context` field that does not fit the surface. Only these four can fail to fit: `command`, `platform` and `route` fit every surface."
                },
                "reports": {
                  "type": "integer",
                  "title": "Reports",
                  "minimum": 0,
                  "description": "Failure reports first stored in the range with this surface and this field, each counted once however often it repeated."
                }
              }
            }
          }
        }
      },
      "FailureContextMisfitTotal": {
        "type": "object",
        "description": "How many failure reports first stored in the range came from one surface with one context field that does not fit it.",
        "additionalProperties": false,
        "required": [
          "surface",
          "field",
          "reports"
        ],
        "properties": {
          "surface": {
            "type": "string",
            "title": "Surface",
            "enum": [
              "tray",
              "popover",
              "console",
              "service",
              "extension",
              "cli"
            ],
            "x-enum-varnames": [
              "FailureContextMisfitTotalSurfaceTray",
              "FailureContextMisfitTotalSurfacePopover",
              "FailureContextMisfitTotalSurfaceConsole",
              "FailureContextMisfitTotalSurfaceService",
              "FailureContextMisfitTotalSurfaceExtension",
              "FailureContextMisfitTotalSurfaceCli"
            ],
            "description": "The report's `failure.surface`, as in FailureDiagnostic."
          },
          "field": {
            "type": "string",
            "title": "Field",
            "enum": [
              "driver",
              "browserMajor",
              "extensionVersion",
              "exitCode"
            ],
            "x-enum-varnames": [
              "FailureContextMisfitTotalFieldDriver",
              "FailureContextMisfitTotalFieldBrowserMajor",
              "FailureContextMisfitTotalFieldExtensionVersion",
              "FailureContextMisfitTotalFieldExitCode"
            ],
            "description": "The `failure.context` field that does not fit the surface. Only these four can fail to fit: `command`, `platform` and `route` fit every surface."
          },
          "reports": {
            "type": "integer",
            "title": "Reports",
            "minimum": 0,
            "description": "Failure reports first stored in the range with this surface and this field, each counted once however often it repeated."
          }
        }
      },
      "LinkClickLinkTotal": {
        "type": "object",
        "description": "Link click totals for one link over the range.",
        "additionalProperties": false,
        "required": [
          "linkId",
          "clicks",
          "computers"
        ],
        "properties": {
          "linkId": {
            "type": "string",
            "title": "Link ID",
            "x-id-format": "external",
            "pattern": "^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$",
            "maxLength": 200,
            "description": "Coarse id of the link, as in LinkClickCount.linkId."
          },
          "clicks": {
            "type": "integer",
            "title": "Clicks",
            "minimum": 0,
            "description": "Clicks on this link over the range, across surfaces."
          },
          "computers": {
            "type": "integer",
            "title": "Computers",
            "minimum": 0,
            "description": "Distinct installs that clicked this link in the range."
          }
        }
      }
    }
  }
};

export default UsageSchema;
